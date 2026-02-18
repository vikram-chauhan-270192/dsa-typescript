// stack.ts
export class Stack<T> implements Iterable<T> {
    private items: T[] = [];

    constructor(initial?: Iterable<T>) {
        if (initial) {
            for (const item of initial) this.items.push(item);
        }
    }

    push(value: T): void {
        this.items.push(value);
    }

    pop(): T | undefined {
        return this.items.pop();
    }

    /**
     * Strict pop: throws if stack is empty
     */
    popOrThrow(message = "Stack is empty"): T {
        const value = this.items.pop();
        if (value === undefined) throw new Error(message);
        return value;
    }

    peek(): T | undefined {
        return this.items[this.items.length - 1];
    }

    peekOrThrow(message = "Stack is empty"): T {
        const value = this.peek();
        if (value === undefined) throw new Error(message);
        return value;
    }

    size(): number {
        return this.items.length;
    }

    isEmpty(): boolean {
        return this.items.length === 0;
    }

    clear(): void {
        this.items.length = 0;
    }

    toArray(): T[] {
        return [...this.items];
    }

    /**
     * Iterates from top -> bottom
     */
    *[Symbol.iterator](): Iterator<T> {
        for (let i = this.items.length - 1; i >= 0; i--) {
            yield this.items[i];
        }
    }
}

// Queue

// queue.ts
export class Queue<T> implements Iterable<T> {
    private items: T[] = [];
    private headIndex = 0;

    constructor(initial?: Iterable<T>) {
        if (initial) {
            for (const item of initial) this.enqueue(item);
        }
    }

    enqueue(value: T): void {
        this.items.push(value);
    }

    dequeue(): T | undefined {
        if (this.isEmpty()) return undefined;

        const value = this.items[this.headIndex];
        this.headIndex++;

        // Memory compaction (important for long-running apps)
        if (this.headIndex > 50 && this.headIndex * 2 >= this.items.length) {
            this.items = this.items.slice(this.headIndex);
            this.headIndex = 0;
        }

        return value;
    }

    dequeueOrThrow(message = "Queue is empty"): T {
        const value = this.dequeue();
        if (value === undefined) throw new Error(message);
        return value;
    }

    peek(): T | undefined {
        return this.items[this.headIndex];
    }

    peekOrThrow(message = "Queue is empty"): T {
        const value = this.peek();
        if (value === undefined) throw new Error(message);
        return value;
    }

    size(): number {
        return this.items.length - this.headIndex;
    }

    isEmpty(): boolean {
        return this.size() === 0;
    }

    clear(): void {
        this.items = [];
        this.headIndex = 0;
    }

    toArray(): T[] {
        return this.items.slice(this.headIndex);
    }

    /**
     * Iterates from front -> back
     */
    *[Symbol.iterator](): Iterator<T> {
        for (let i = this.headIndex; i < this.items.length; i++) {
            yield this.items[i];
        }
    }
}

// Deque (Double Ended Queue)

// deque.ts
export class Deque<T> implements Iterable<T> {
    private items = new Map<number, T>();
    private head = 0;
    private tail = 0;

    pushBack(value: T): void {
        this.items.set(this.tail, value);
        this.tail++;
    }

    pushFront(value: T): void {
        this.head--;
        this.items.set(this.head, value);
    }

    popFront(): T | undefined {
        if (this.isEmpty()) return undefined;

        const value = this.items.get(this.head);
        this.items.delete(this.head);
        this.head++;
        return value;
    }

    popBack(): T | undefined {
        if (this.isEmpty()) return undefined;

        this.tail--;
        const value = this.items.get(this.tail);
        this.items.delete(this.tail);
        return value;
    }

    peekFront(): T | undefined {
        return this.items.get(this.head);
    }

    peekBack(): T | undefined {
        return this.items.get(this.tail - 1);
    }

    size(): number {
        return this.tail - this.head;
    }

    isEmpty(): boolean {
        return this.size() === 0;
    }

    clear(): void {
        this.items.clear();
        this.head = 0;
        this.tail = 0;
    }

    *[Symbol.iterator](): Iterator<T> {
        for (let i = this.head; i < this.tail; i++) {
            yield this.items.get(i)!;
        }
    }
}

// Usage Examples

// Stack
const s = new Stack<number>();
s.push(10);
s.push(20);
console.log(s.pop()); // 20
console.log(s.peek()); // 10

// Queue
const q = new Queue<string>(["job1", "job2"]);
q.enqueue("job3");
console.log(q.dequeue()); // job1

// Deque
const d = new Deque<number>();
d.pushBack(1);
d.pushBack(2);
d.pushFront(0);
console.log([...d]); // [0, 1, 2]