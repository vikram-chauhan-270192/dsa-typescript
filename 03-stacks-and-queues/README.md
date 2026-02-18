https://chatgpt.com/share/699574bf-060c-800e-92fe-c865d97d4db7

# Stacks & Queues (TypeScript)

A small TypeScript project that demonstrates core linear data structures: Stack (LIFO), Queue (FIFO), and Deque (double-ended queue). The implementation emphasizes clarity, safe accessors, iteration support, and practical memory behavior for long-running queues.

## What This Project Contains

- `index.ts` implements the data structures and includes simple usage examples.
- `README.md` documents the project and the file contents.

## File Guide

### `index.ts`

This single file contains three generic classes plus usage examples. It is effectively a combined module for Stack, Queue, and Deque.

#### `Stack<T>`

A classic last-in, first-out stack backed by a private array.

Key points:

- Internal storage is `items: T[]`.
- The constructor can load an initial `Iterable<T>` (preserves iteration order as provided).
- Safe accessors (`pop`/`peek`) return `undefined` when empty.
- Strict accessors (`popOrThrow`/`peekOrThrow`) throw on empty, which is useful when emptiness is a logic error.
- Implements `Iterable<T>` so you can iterate from **top to bottom**.

Public API:

- `push(value: T): void` adds to top.
- `pop(): T | undefined` removes from top, returns `undefined` if empty.
- `popOrThrow(message?: string): T` throws if empty.
- `peek(): T | undefined` reads top without removing.
- `peekOrThrow(message?: string): T` throws if empty.
- `size(): number` returns number of items.
- `isEmpty(): boolean` convenience check.
- `clear(): void` empties the stack.
- `toArray(): T[]` returns a shallow copy (bottom to top).
- `[Symbol.iterator]()` yields items from top to bottom.

Typical time complexity:

| Operation | Complexity |
| --- | --- |
| `push`, `pop`, `peek` | O(1) |
| `size`, `isEmpty` | O(1) |
| `toArray`, iteration | O(n) |

#### `Queue<T>`

A first-in, first-out queue implemented with an array and a moving head index to keep dequeues O(1) without shifting.

Key points:

- Internal storage is `items: T[]` with `headIndex` pointing to the front.
- `dequeue()` moves the head index rather than shifting the array.
- Memory compaction happens when `headIndex > 50` **and** `headIndex * 2 >= items.length`. This keeps memory usage reasonable for long-running processes with many dequeues.
- Implements `Iterable<T>` so you can iterate from **front to back**.

Public API:

- `enqueue(value: T): void` adds to back.
- `dequeue(): T | undefined` removes from front, returns `undefined` if empty.
- `dequeueOrThrow(message?: string): T` throws if empty.
- `peek(): T | undefined` reads front without removing.
- `peekOrThrow(message?: string): T` throws if empty.
- `size(): number` returns number of items currently in queue.
- `isEmpty(): boolean` convenience check.
- `clear(): void` empties the queue.
- `toArray(): T[]` returns a shallow copy from front to back.
- `[Symbol.iterator]()` yields items from front to back.

Typical time complexity:

| Operation | Complexity |
| --- | --- |
| `enqueue`, `dequeue`, `peek` | Amortized O(1) |
| `size`, `isEmpty` | O(1) |
| `toArray`, iteration | O(n) |

#### `Deque<T>`

A double-ended queue that supports pushing and popping at both ends. It uses a `Map<number, T>` with `head` and `tail` indexes, which avoids costly shifts or reindexing.

Key points:

- Internal storage is `Map<number, T>`.
- `head` and `tail` are integer counters; the deque is empty when `head === tail`.
- Supports push/pop from both ends in O(1) time.
- Implements `Iterable<T>` so you can iterate from **front to back**.

Public API:

- `pushBack(value: T): void` adds to back.
- `pushFront(value: T): void` adds to front.
- `popFront(): T | undefined` removes from front.
- `popBack(): T | undefined` removes from back.
- `peekFront(): T | undefined` reads front without removing.
- `peekBack(): T | undefined` reads back without removing.
- `size(): number` returns number of items.
- `isEmpty(): boolean` convenience check.
- `clear(): void` empties the deque.
- `[Symbol.iterator]()` yields items from front to back.

Typical time complexity:

| Operation | Complexity |
| --- | --- |
| `pushFront`, `pushBack`, `popFront`, `popBack`, `peekFront`, `peekBack` | O(1) |
| `size`, `isEmpty` | O(1) |
| iteration | O(n) |

#### Usage Examples (Bottom of `index.ts`)

The file ends with short examples demonstrating each data structure. These examples are **top-level code**, meaning they execute when `index.ts` is run or imported.

What the examples do:

- Create a `Stack<number>`, push values, then `pop` and `peek`.
- Create a `Queue<string>` with initial jobs, `enqueue` a new one, then `dequeue`.
- Create a `Deque<number>`, push at both ends, then spread-iterate the result.

If you want to use this as a reusable module without side effects, consider removing or moving those examples into a separate file (for example `examples.ts`).

## Notes on Iteration Order

- `Stack<T>` iteration yields from **top to bottom** (last pushed first).
- `Queue<T>` and `Deque<T>` iteration yield from **front to back** (oldest to newest).

## Quick Run

If you have a TypeScript runner installed:

```bash
npx ts-node index.ts
```

If you prefer `tsc`, compile then run the output:

```bash
tsc index.ts && node index.js
```
