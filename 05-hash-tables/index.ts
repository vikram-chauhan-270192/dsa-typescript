/* ============================================================
   Advanced Hash Table (Separate Chaining) - TypeScript
   - Generic key/value types
   - Object keys supported via WeakMap identity hashing
   - Custom hash function support
   - Auto-resize (grow/shrink)
   - Iterators
   ============================================================ */

type PrimitiveKey = string | number | boolean | bigint | symbol | null | undefined;
type HashableKey = PrimitiveKey | object;

type Entry<K, V> = {
    key: K;
    value: V;
    hash: number;
    next: Entry<K, V> | null;
};

type HashFn<K> = (key: K) => number;
type EqualsFn<K> = (a: K, b: K) => boolean;

type HashTableOptions<K> = {
    initialCapacity?: number; // will be normalized to power of 2
    maxLoadFactor?: number;   // default 0.75
    minLoadFactor?: number;   // default 0.15
    hash?: HashFn<K>;
    equals?: EqualsFn<K>;
};

function isPowerOfTwo(n: number) {
    return n > 0 && (n & (n - 1)) === 0;
}

function nextPowerOfTwo(n: number) {
    let p = 1;
    while (p < n) p <<= 1;
    return p;
}

/**
 * 32-bit mix function (good avalanche for hash distribution)
 */
function mix32(x: number): number {
    x |= 0;
    x ^= x >>> 16;
    x = Math.imul(x, 0x7feb352d);
    x ^= x >>> 15;
    x = Math.imul(x, 0x846ca68b);
    x ^= x >>> 16;
    return x | 0;
}

/**
 * FNV-1a for strings -> 32-bit
 */
function fnv1a32(str: string): number {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
    }
    return h | 0;
}

/**
 * Stable identity hash for objects using WeakMap.
 * (Like how real hash tables treat object references.)
 */
class ObjectIdentityHasher {
    private wm = new WeakMap<object, number>();
    private nextId = 1;

    hash(obj: object): number {
        const existing = this.wm.get(obj);
        if (existing !== undefined) return existing;

        // Mix the incremental id so early objects don't cluster
        const id = mix32(this.nextId++);
        this.wm.set(obj, id);
        return id;
    }
}

const objectHasher = new ObjectIdentityHasher();

/**
 * Default hash for "HashableKey"
 */
function defaultHash(key: HashableKey): number {
    if (key === null) return 0x12345678;
    if (key === undefined) return 0x87654321;

    switch (typeof key) {
        case "string":
            return mix32(fnv1a32(key));
        case "number":
            // Handle NaN and -0 consistently
            if (Number.isNaN(key)) return 0x7fc00000;
            if (Object.is(key, -0)) return mix32(0);
            return mix32(key | 0) ^ mix32(Math.floor(key * 1e6));
        case "bigint":
            return mix32(Number(key & BigInt(0xffffffff)));
        case "boolean":
            return key ? 0x9e3779b9 : 0x85ebca6b;
        case "symbol":
            // Symbol description is not unique but decent fallback.
            // Real engines use identity for symbols; we can mimic by string.
            return mix32(fnv1a32(String(key)));
        case "object":
            return objectHasher.hash(key);
        default:
            // should never happen
            return 0;
    }
}

/**
 * Default equality:
 * - Uses Object.is so NaN matches NaN and -0 differs from 0
 */
function defaultEquals<K>(a: K, b: K): boolean {
    return Object.is(a, b);
}

export class HashTable<K extends HashableKey, V> implements Iterable<[K, V]> {
    private buckets: Array<Entry<K, V> | null>;
    private _size = 0;

    private readonly maxLoadFactor: number;
    private readonly minLoadFactor: number;

    private readonly hashFn: HashFn<K>;
    private readonly equalsFn: EqualsFn<K>;

    constructor(options: HashTableOptions<K> = {}) {
        const cap = options.initialCapacity ?? 16;
        const normalized = isPowerOfTwo(cap) ? cap : nextPowerOfTwo(cap);

        this.buckets = new Array(normalized).fill(null);

        this.maxLoadFactor = options.maxLoadFactor ?? 0.75;
        this.minLoadFactor = options.minLoadFactor ?? 0.15;

        this.hashFn = options.hash ?? ((k) => defaultHash(k as unknown as HashableKey));
        this.equalsFn = options.equals ?? defaultEquals;
    }

    get size(): number {
        return this._size;
    }

    get capacity(): number {
        return this.buckets.length;
    }

    get loadFactor(): number {
        return this._size / this.buckets.length;
    }

    clear(): void {
        this.buckets.fill(null);
        this._size = 0;
    }

    has(key: K): boolean {
        return this.getEntry(key) !== null;
    }

    get(key: K): V | undefined {
        const e = this.getEntry(key);
        return e ? e.value : undefined;
    }

    /**
     * Like Map.set
     */
    set(key: K, value: V): this {
        this.ensureGrow();

        const hash = this.hashFn(key) | 0;
        const idx = this.indexFor(hash);

        let head = this.buckets[idx];
        let curr = head;

        while (curr) {
            // Fast path: hash match first, then equals
            if (curr.hash === hash && this.equalsFn(curr.key, key)) {
                curr.value = value;
                return this;
            }
            curr = curr.next;
        }

        // Insert at head (O(1))
        const entry: Entry<K, V> = { key, value, hash, next: head };
        this.buckets[idx] = entry;
        this._size++;

        return this;
    }

    /**
     * Like Map.delete
     */
    delete(key: K): boolean {
        const hash = this.hashFn(key) | 0;
        const idx = this.indexFor(hash);

        let curr = this.buckets[idx];
        let prev: Entry<K, V> | null = null;

        while (curr) {
            if (curr.hash === hash && this.equalsFn(curr.key, key)) {
                if (prev) prev.next = curr.next;
                else this.buckets[idx] = curr.next;

                this._size--;
                this.ensureShrink();
                return true;
            }

            prev = curr;
            curr = curr.next;
        }

        return false;
    }

    /**
     * Like Map.get but throws if missing
     */
    getOrThrow(key: K, msg?: string): V {
        const v = this.get(key);
        if (v === undefined) {
            throw new Error(msg ?? `Key not found: ${String(key)}`);
        }
        return v;
    }

    /**
     * Like Map.set if absent
     */
    setIfAbsent(key: K, factory: () => V): V {
        const existing = this.getEntry(key);
        if (existing) return existing.value;

        const value = factory();
        this.set(key, value);
        return value;
    }

    /**
     * Like Map.forEach
     */
    forEach(fn: (value: V, key: K, table: this) => void): void {
        for (const [k, v] of this) fn(v, k, this);
    }

    *keys(): IterableIterator<K> {
        for (const [k] of this) yield k;
    }

    *values(): IterableIterator<V> {
        for (const [, v] of this) yield v;
    }

    *entries(): IterableIterator<[K, V]> {
        yield* this;
    }

    /**
     * Iterator for `for...of`
     */
    *[Symbol.iterator](): IterableIterator<[K, V]> {
        for (let i = 0; i < this.buckets.length; i++) {
            let curr = this.buckets[i];
            while (curr) {
                yield [curr.key, curr.value];
                curr = curr.next;
            }
        }
    }

    // ============================================================
    // Internals
    // ============================================================

    private getEntry(key: K): Entry<K, V> | null {
        const hash = this.hashFn(key) | 0;
        const idx = this.indexFor(hash);

        let curr = this.buckets[idx];
        while (curr) {
            if (curr.hash === hash && this.equalsFn(curr.key, key)) return curr;
            curr = curr.next;
        }
        return null;
    }

    /**
     * Capacity is always power-of-two => use bitmask.
     * Equivalent to `hash % capacity` but faster.
     */
    private indexFor(hash: number): number {
        return hash & (this.buckets.length - 1);
    }

    private ensureGrow(): void {
        if (this.loadFactor <= this.maxLoadFactor) return;
        this.resize(this.buckets.length * 2);
    }

    private ensureShrink(): void {
        // don't shrink too far
        if (this.buckets.length <= 16) return;
        if (this.loadFactor >= this.minLoadFactor) return;
        this.resize(this.buckets.length >>> 1);
    }

    private resize(newCapacity: number): void {
        const cap = isPowerOfTwo(newCapacity) ? newCapacity : nextPowerOfTwo(newCapacity);
        const oldBuckets = this.buckets;

        this.buckets = new Array(cap).fill(null);

        // Rehash all entries into new bucket array
        for (let i = 0; i < oldBuckets.length; i++) {
            let curr = oldBuckets[i];

            while (curr) {
                const next = curr.next;

                const idx = this.indexFor(curr.hash);
                curr.next = this.buckets[idx];
                this.buckets[idx] = curr;

                curr = next;
            }
        }
    }
}

// Usage example:

const table = new HashTable<object | string, number>();

const userA = { id: 1 };
const userB = { id: 1 };

table.set("hello", 10);
table.set(userA, 99);

// Different object identity => different key
table.set(userB, 77);

console.log(table.get("hello")); // 10
console.log(table.get(userA));   // 99
console.log(table.get(userB));   // 77

console.log(table.size);         // 3
console.log(table.loadFactor);   // depends on capacity

for (const [k, v] of table) {
    console.log(k, v);
}
