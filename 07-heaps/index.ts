type Comparator<T> = (a: T, b: T) => number;

/**
 * Advanced Binary Heap (Array-backed)
 *
 * Comparator rules:
 * - return < 0 => a has higher priority than b
 * - return > 0 => b has higher priority than a
 * - return 0 => equal
 *
 * So:
 * - MinHeap comparator: (a, b) => a - b
 * - MaxHeap comparator: (a, b) => b - a
 */
export class Heap<T> {
    private data: T[] = [];

    constructor(
        private readonly compare: Comparator<T>,
        initial?: Iterable<T>
    ) {
        if (initial) {
            this.data = Array.from(initial);
            this.heapify();
        }
    }

    // -------------------------
    // Core API
    // -------------------------

    size(): number {
        return this.data.length;
    }

    isEmpty(): boolean {
        return this.data.length === 0;
    }

    peek(): T | undefined {
        return this.data[0];
    }

    toArray(): T[] {
        return [...this.data];
    }

    clear(): void {
        this.data.length = 0;
    }

    push(value: T): void {
        this.data.push(value);
        this.siftUp(this.data.length - 1);
    }

    /**
     * Pops the top element (min/max depending on comparator)
     * O(log n)
     */
    pop(): T | undefined {
        if (this.data.length === 0) return undefined;
        if (this.data.length === 1) return this.data.pop();

        const top = this.data[0];
        this.data[0] = this.data.pop()!;
        this.siftDown(0);

        return top;
    }

    /**
     * Replace heap top with new value and re-balance.
     * Useful in streaming / top-k algorithms.
     *
     * O(log n)
     */
    replaceTop(value: T): T | undefined {
        if (this.data.length === 0) {
            this.data.push(value);
            return undefined;
        }

        const old = this.data[0];
        this.data[0] = value;
        this.siftDown(0);
        return old;
    }

    /**
     * Heapify from current array in O(n)
     */
    private heapify(): void {
        // Start from last parent
        for (let i = this.parentIndex(this.data.length - 1); i >= 0; i--) {
            this.siftDown(i);
        }
    }

    // -------------------------
    // Advanced Ops
    // -------------------------

    /**
     * Remove first matching value using a predicate.
     * O(n) to find + O(log n) to restore heap
     */
    removeWhere(predicate: (value: T) => boolean): T | undefined {
        const idx = this.data.findIndex(predicate);
        if (idx === -1) return undefined;
        return this.removeAt(idx);
    }

    /**
     * Remove first matching value (===).
     * O(n) + O(log n)
     */
    remove(value: T): T | undefined {
        return this.removeWhere((v) => Object.is(v, value));
    }

    /**
     * Remove element at a given index.
     * O(log n)
     */
    removeAt(index: number): T | undefined {
        if (index < 0 || index >= this.data.length) return undefined;

        const removed = this.data[index];
        const last = this.data.pop()!;

        // If we removed last element, done.
        if (index === this.data.length) {
            return removed;
        }

        // Put last element into the removed slot
        this.data[index] = last;

        // Fix heap: either siftUp or siftDown depending on priority change
        this.fixAt(index);

        return removed;
    }

    /**
     * If you mutate an element in-place (priority change),
     * call updateAt(index) to restore heap property.
     */
    updateAt(index: number): void {
        if (index < 0 || index >= this.data.length) return;
        this.fixAt(index);
    }

    /**
     * Rebalances from index by deciding whether to sift up or down.
     */
    private fixAt(index: number): void {
        // If element has higher priority than parent -> siftUp
        const parent = this.parentIndex(index);
        if (index > 0 && this.compare(this.data[index], this.data[parent]) < 0) {
            this.siftUp(index);
        } else {
            this.siftDown(index);
        }
    }

    // -------------------------
    // Heap Internals
    // -------------------------

    private siftUp(index: number): void {
        let i = index;

        while (i > 0) {
            const p = this.parentIndex(i);

            // If child has higher priority than parent -> swap
            if (this.compare(this.data[i], this.data[p]) < 0) {
                this.swap(i, p);
                i = p;
            } else {
                break;
            }
        }
    }

    private siftDown(index: number): void {
        let i = index;
        const n = this.data.length;

        while (true) {
            const left = this.leftChildIndex(i);
            const right = this.rightChildIndex(i);

            let best = i;

            // Choose child with higher priority (smaller compare result)
            if (left < n && this.compare(this.data[left], this.data[best]) < 0) {
                best = left;
            }
            if (right < n && this.compare(this.data[right], this.data[best]) < 0) {
                best = right;
            }

            if (best !== i) {
                this.swap(i, best);
                i = best;
            } else {
                break;
            }
        }
    }

    private swap(i: number, j: number): void {
        const tmp = this.data[i];
        this.data[i] = this.data[j];
        this.data[j] = tmp;
    }

    private parentIndex(i: number): number {
        return Math.floor((i - 1) / 2);
    }

    private leftChildIndex(i: number): number {
        return i * 2 + 1;
    }

    private rightChildIndex(i: number): number {
        return i * 2 + 2;
    }
}

// MinHeap + MaxHeap Helpers

export class MinHeap<T> extends Heap<T> {
    constructor(compareFn?: Comparator<T>, initial?: Iterable<T>) {
        super(compareFn ?? ((a, b) => (a as any) - (b as any)), initial);
    }
}

export class MaxHeap<T> extends Heap<T> {
    constructor(compareFn?: Comparator<T>, initial?: Iterable<T>) {
        super(compareFn ?? ((a, b) => (b as any) - (a as any)), initial);
    }
}

// Example 1: Min Heap (Numbers)

const h = new MinHeap<number>();

h.push(5);
h.push(1);
h.push(10);
h.push(3);

console.log(h.pop()); // 1
console.log(h.pop()); // 3
console.log(h.peek()); // 5

// Example 2: Priority Queue (Objects)

type Job = {
    id: string;
    priority: number; // smaller number = higher priority
    createdAt: number;
};

const jobHeap = new Heap<Job>((a, b) => {
    // priority first
    if (a.priority !== b.priority) return a.priority - b.priority;

    // tie breaker: earlier created first
    return a.createdAt - b.createdAt;
});

jobHeap.push({ id: "A", priority: 2, createdAt: 10 });
jobHeap.push({ id: "B", priority: 1, createdAt: 20 });
jobHeap.push({ id: "C", priority: 1, createdAt: 5 });

console.log(jobHeap.pop());
// { id: "C", priority: 1, createdAt: 5 }

// Example 3: Top-K Largest Elements (Real Use Case)

function topKLargest(nums: number[], k: number): number[] {
    const heap = new MinHeap<number>();

    for (const n of nums) {
        if (heap.size() < k) {
            heap.push(n);
        } else if (n > heap.peek()!) {
            heap.replaceTop(n);
        }
    }

    return heap.toArray().sort((a, b) => b - a);
}

console.log(topKLargest([3, 1, 5, 12, 2, 11], 3));
// [12, 11, 5]
