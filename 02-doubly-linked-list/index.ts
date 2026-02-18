/* ============================================================
   Advanced Doubly Linked List - TypeScript
   - Generic
   - Iterable
   - O(1) add/remove at both ends
   - O(1) insertBefore/After with node reference
   - Node ownership safety
   ============================================================ */

export class DoublyLinkedListNode<T> {
    public value: T;

    public prev: DoublyLinkedListNode<T> | null = null;
    public next: DoublyLinkedListNode<T> | null = null;

    // Ownership marker to prevent inserting foreign nodes
    // (very useful in large codebases)
    readonly #ownerId: symbol;

    constructor(value: T, ownerId: symbol) {
        this.value = value;
        this.#ownerId = ownerId;
    }

    /** Internal: ensures node belongs to list */
    belongsTo(ownerId: symbol): boolean {
        return this.#ownerId === ownerId;
    }
}

export class DoublyLinkedList<T> implements Iterable<T> {
    #head: DoublyLinkedListNode<T> | null = null;
    #tail: DoublyLinkedListNode<T> | null = null;

    #size = 0;
    readonly #ownerId = Symbol("DoublyLinkedListOwner");

    // =========================
    // Basic Properties
    // =========================

    get size(): number {
        return this.#size;
    }

    get isEmpty(): boolean {
        return this.#size === 0;
    }

    get head(): DoublyLinkedListNode<T> | null {
        return this.#head;
    }

    get tail(): DoublyLinkedListNode<T> | null {
        return this.#tail;
    }

    // =========================
    // Node Factory
    // =========================

    createNode(value: T): DoublyLinkedListNode<T> {
        return new DoublyLinkedListNode(value, this.#ownerId);
    }

    // =========================
    // Core O(1) Operations
    // =========================

    push(value: T): DoublyLinkedListNode<T> {
        const node = this.createNode(value);
        return this.pushNode(node);
    }

    pushNode(node: DoublyLinkedListNode<T>): DoublyLinkedListNode<T> {
        this.#assertNodeOwnership(node);
        this.#assertNodeDetached(node);

        if (!this.#tail) {
            // Empty list
            this.#head = node;
            this.#tail = node;
        } else {
            node.prev = this.#tail;
            this.#tail.next = node;
            this.#tail = node;
        }

        this.#size++;
        return node;
    }

    unshift(value: T): DoublyLinkedListNode<T> {
        const node = this.createNode(value);
        return this.unshiftNode(node);
    }

    unshiftNode(node: DoublyLinkedListNode<T>): DoublyLinkedListNode<T> {
        this.#assertNodeOwnership(node);
        this.#assertNodeDetached(node);

        if (!this.#head) {
            this.#head = node;
            this.#tail = node;
        } else {
            node.next = this.#head;
            this.#head.prev = node;
            this.#head = node;
        }

        this.#size++;
        return node;
    }

    pop(): T | undefined {
        if (!this.#tail) return undefined;
        const node = this.#tail;
        this.removeNode(node);
        return node.value;
    }

    shift(): T | undefined {
        if (!this.#head) return undefined;
        const node = this.#head;
        this.removeNode(node);
        return node.value;
    }

    // =========================
    // Insert Operations (O(1) with node ref)
    // =========================

    insertAfter(
        target: DoublyLinkedListNode<T>,
        value: T
    ): DoublyLinkedListNode<T> {
        const node = this.createNode(value);
        return this.insertAfterNode(target, node);
    }

    insertAfterNode(
        target: DoublyLinkedListNode<T>,
        node: DoublyLinkedListNode<T>
    ): DoublyLinkedListNode<T> {
        this.#assertNodeOwnership(target);
        this.#assertNodeOwnership(node);
        this.#assertNodeInList(target);
        this.#assertNodeDetached(node);

        const next = target.next;

        node.prev = target;
        node.next = next;

        target.next = node;

        if (next) {
            next.prev = node;
        } else {
            // target was tail
            this.#tail = node;
        }

        this.#size++;
        return node;
    }

    insertBefore(
        target: DoublyLinkedListNode<T>,
        value: T
    ): DoublyLinkedListNode<T> {
        const node = this.createNode(value);
        return this.insertBeforeNode(target, node);
    }

    insertBeforeNode(
        target: DoublyLinkedListNode<T>,
        node: DoublyLinkedListNode<T>
    ): DoublyLinkedListNode<T> {
        this.#assertNodeOwnership(target);
        this.#assertNodeOwnership(node);
        this.#assertNodeInList(target);
        this.#assertNodeDetached(node);

        const prev = target.prev;

        node.next = target;
        node.prev = prev;

        target.prev = node;

        if (prev) {
            prev.next = node;
        } else {
            // target was head
            this.#head = node;
        }

        this.#size++;
        return node;
    }

    // =========================
    // Remove (O(1) with node ref)
    // =========================

    removeNode(node: DoublyLinkedListNode<T>): void {
        this.#assertNodeOwnership(node);
        this.#assertNodeInList(node);

        const prev = node.prev;
        const next = node.next;

        if (prev) prev.next = next;
        else this.#head = next;

        if (next) next.prev = prev;
        else this.#tail = prev;

        // fully detach node
        node.prev = null;
        node.next = null;

        this.#size--;
    }

    clear(): void {
        let cur = this.#head;
        while (cur) {
            const next = cur.next;
            cur.prev = null;
            cur.next = null;
            cur = next;
        }

        this.#head = null;
        this.#tail = null;
        this.#size = 0;
    }

    // =========================
    // Searching (O(n))
    // =========================

    findNode(predicate: (value: T, index: number) => boolean) {
        let i = 0;
        for (let cur = this.#head; cur; cur = cur.next) {
            if (predicate(cur.value, i)) return cur;
            i++;
        }
        return null;
    }

    find(predicate: (value: T, index: number) => boolean): T | undefined {
        return this.findNode(predicate)?.value;
    }

    // =========================
    // Conversion
    // =========================

    toArray(): T[] {
        const out: T[] = [];
        for (const v of this) out.push(v);
        return out;
    }

    static fromArray<T>(arr: readonly T[]): DoublyLinkedList<T> {
        const list = new DoublyLinkedList<T>();
        for (const v of arr) list.push(v);
        return list;
    }

    // =========================
    // Functional Helpers
    // =========================

    map<U>(fn: (value: T, index: number) => U): DoublyLinkedList<U> {
        const out = new DoublyLinkedList<U>();
        let i = 0;
        for (const v of this) {
            out.push(fn(v, i));
            i++;
        }
        return out;
    }

    filter(fn: (value: T, index: number) => boolean): DoublyLinkedList<T> {
        const out = new DoublyLinkedList<T>();
        let i = 0;
        for (const v of this) {
            if (fn(v, i)) out.push(v);
            i++;
        }
        return out;
    }

    // =========================
    // Iteration
    // =========================

    *[Symbol.iterator](): Iterator<T> {
        for (let cur = this.#head; cur; cur = cur.next) {
            yield cur.value;
        }
    }

    *valuesReverse(): IterableIterator<T> {
        for (let cur = this.#tail; cur; cur = cur.prev) {
            yield cur.value;
        }
    }

    *nodes(): IterableIterator<DoublyLinkedListNode<T>> {
        for (let cur = this.#head; cur; cur = cur.next) {
            yield cur;
        }
    }

    *nodesReverse(): IterableIterator<DoublyLinkedListNode<T>> {
        for (let cur = this.#tail; cur; cur = cur.prev) {
            yield cur;
        }
    }

    // =========================
    // Internal Safety Checks
    // =========================

    #assertNodeOwnership(node: DoublyLinkedListNode<T>) {
        if (!node.belongsTo(this.#ownerId)) {
            throw new Error(
                "This node does not belong to this list. (Node ownership violation)"
            );
        }
    }

    #assertNodeDetached(node: DoublyLinkedListNode<T>) {
        // If prev/next exists, node is already in some list
        if (node.prev !== null || node.next !== null) {
            throw new Error(
                "Cannot insert a node that is already linked. Remove it first."
            );
        }

        // Edge case: single node list: prev/next can be null but still be in list
        // So also check if it's the current head/tail.
        if (node === this.#head || node === this.#tail) {
            throw new Error("Cannot insert a node that is already in this list.");
        }
    }

    #assertNodeInList(node: DoublyLinkedListNode<T>) {
        // A cheap check: head/tail OR linked pointers
        // (This avoids O(n) membership checks)
        if (node === this.#head || node === this.#tail) return;
        if (node.prev !== null || node.next !== null) return;

        throw new Error("Node is not in this list.");
    }
}

// Example Usage

const list = new DoublyLinkedList<number>();

list.push(10);
list.push(20);
list.unshift(5);

console.log(list.toArray()); // [5, 10, 20]

const node10 = list.findNode(v => v === 10)!;
list.insertAfter(node10, 15);

console.log(list.toArray()); // [5, 10, 15, 20]

list.removeNode(node10);
console.log(list.toArray()); // [5, 15, 20]

console.log([...list.valuesReverse()]); // [20, 15, 5]
