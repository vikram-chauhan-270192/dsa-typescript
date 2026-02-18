/* =========================================
   LinkedListNode<T>
========================================= */

class LinkedListNode<T> {
    public next: LinkedListNode<T> | null = null;

    constructor(public value: T) {}
}

/* =========================================
   LinkedList<T>
========================================= */

export class LinkedList<T> implements Iterable<T> {
    private head: LinkedListNode<T> | null = null;
    private tail: LinkedListNode<T> | null = null;
    private _size = 0;

    /* -----------------------------
       Getters
    ----------------------------- */

    get size(): number {
        return this._size;
    }

    get isEmpty(): boolean {
        return this._size === 0;
    }

    peekFirst(): T | undefined {
        return this.head?.value;
    }

    peekLast(): T | undefined {
        return this.tail?.value;
    }

    /* -----------------------------
       Core Operations (O(1))
    ----------------------------- */

    // O(1)
    push(value: T): this {
        const node = new LinkedListNode(value);

        if (!this.head) {
            this.head = node;
            this.tail = node;
        } else {
            this.tail!.next = node;
            this.tail = node;
        }

        this._size++;
        return this;
    }

    // O(1)
    unshift(value: T): this {
        const node = new LinkedListNode(value);

        if (!this.head) {
            this.head = node;
            this.tail = node;
        } else {
            node.next = this.head;
            this.head = node;
        }

        this._size++;
        return this;
    }

    // O(1) for shift
    shift(): T | undefined {
        if (!this.head) return undefined;

        const removed = this.head;
        this.head = this.head.next;

        // if list became empty
        if (!this.head) {
            this.tail = null;
        }

        this._size--;
        return removed.value;
    }

    // O(n) for pop in singly list (needs previous)
    pop(): T | undefined {
        if (!this.head) return undefined;

        // if only 1 node
        if (this.head === this.tail) {
            const value = this.head.value;
            this.head = null;
            this.tail = null;
            this._size = 0;
            return value;
        }

        let prev = this.head;
        while (prev.next !== this.tail) {
            prev = prev.next!;
        }

        const value = this.tail!.value;
        prev.next = null;
        this.tail = prev;
        this._size--;
        return value;
    }

    /* -----------------------------
       Index Operations
    ----------------------------- */

    // O(n)
    get(index: number): T | undefined {
        return this.getNode(index)?.value;
    }

    // O(n)
    set(index: number, value: T): boolean {
        const node = this.getNode(index);
        if (!node) return false;
        node.value = value;
        return true;
    }

    // O(n)
    insertAt(index: number, value: T): boolean {
        if (index < 0 || index > this._size) return false;

        if (index === 0) {
            this.unshift(value);
            return true;
        }

        if (index === this._size) {
            this.push(value);
            return true;
        }

        const prev = this.getNode(index - 1);
        if (!prev) return false;

        const node = new LinkedListNode(value);
        node.next = prev.next;
        prev.next = node;

        this._size++;
        return true;
    }

    // O(n)
    removeAt(index: number): T | undefined {
        if (index < 0 || index >= this._size) return undefined;

        if (index === 0) return this.shift();

        const prev = this.getNode(index - 1);
        if (!prev || !prev.next) return undefined;

        const removed = prev.next;
        prev.next = removed.next;

        // if removing tail
        if (removed === this.tail) {
            this.tail = prev;
        }

        this._size--;
        return removed.value;
    }

    /* -----------------------------
       Search / Find
    ----------------------------- */

    // O(n)
    find(predicate: (value: T, index: number) => boolean): T | undefined {
        let i = 0;
        for (let node = this.head; node; node = node.next) {
            if (predicate(node.value, i)) return node.value;
            i++;
        }
        return undefined;
    }

    // O(n)
    indexOf(value: T, equals: (a: T, b: T) => boolean = Object.is): number {
        let i = 0;
        for (let node = this.head; node; node = node.next) {
            if (equals(node.value, value)) return i;
            i++;
        }
        return -1;
    }

    /* -----------------------------
       Reverse (In-place)
    ----------------------------- */

    // O(n)
    reverse(): this {
        if (!this.head || this.head === this.tail) return this;

        let prev: LinkedListNode<T> | null = null;
        let current = this.head;

        this.tail = this.head;

        while (current) {
            const next = current.next;
            current.next = prev;
            prev = current;
            current = next;
        }

        this.head = prev;
        return this;
    }

    /* -----------------------------
       Utilities
    ----------------------------- */

    clear(): void {
        this.head = null;
        this.tail = null;
        this._size = 0;
    }

    toArray(): T[] {
        const result: T[] = [];
        for (const value of this) result.push(value);
        return result;
    }

    fromArray(values: Iterable<T>): this {
        for (const v of values) this.push(v);
        return this;
    }

    /* -----------------------------
       Iterable Support
    ----------------------------- */

    *[Symbol.iterator](): Iterator<T> {
        let current = this.head;
        while (current) {
            yield current.value;
            current = current.next;
        }
    }

    /* -----------------------------
       Private Helpers
    ----------------------------- */

    private getNode(index: number): LinkedListNode<T> | null {
        if (index < 0 || index >= this._size) return null;

        let i = 0;
        let current = this.head;

        while (current && i < index) {
            current = current.next;
            i++;
        }

        return current;
    }
}

// Example Usage

const list = new LinkedList<number>();

list.push(10).push(20).push(30);
list.unshift(5);

console.log(list.toArray()); // [5, 10, 20, 30]

console.log(list.pop());     // 30
console.log(list.shift());   // 5

list.insertAt(1, 999);
console.log(list.toArray()); // [10, 999, 20]

list.reverse();
console.log(list.toArray()); // [20, 999, 10]

for (const x of list) {
    console.log(x);
}