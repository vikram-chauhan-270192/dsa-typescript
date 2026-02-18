https://chatgpt.com/share/69957899-1350-800e-91ae-7cbebb0b2baa

# Heaps (TypeScript)

This project is a compact, self-contained implementation of a binary heap with a flexible comparator. It includes a generic `Heap<T>` class, convenience `MinHeap` and `MaxHeap` wrappers, and practical usage examples like a priority queue and a top-k algorithm.

**Contents**
1. Project Overview
2. File Guide
3. Heap API Reference
4. Heap Internals
5. Included Examples
6. Complexity Summary

**Project Overview**
- **Data structure:** Array-backed binary heap with customizable ordering.
- **Key feature:** Comparator-driven priority, so the same implementation can behave as min-heap or max-heap.
- **Extras:** `replaceTop`, `remove`, `removeWhere`, `removeAt`, `updateAt` for advanced use cases.

**File Guide**

`index.ts`
- Defines a generic heap with a comparator for priority.
- Provides `MinHeap` and `MaxHeap` convenience classes.
- Includes multiple runnable examples at the bottom of the file.

Detailed walkthrough of `index.ts`:
- `Comparator<T>` is a type alias describing how priority is decided.
- `Heap<T>` is the core class with:
  - Data stored in a flat array (`data`) representing a binary heap.
  - A comparator function stored as `compare`.
  - An optional iterable `initial` that triggers `heapify`.
- `MinHeap<T>` and `MaxHeap<T>` wrap `Heap<T>` with default numeric comparators.
- Three usage examples demonstrate numeric heaps, object-based priority queues, and top-k selection.

**Heap API Reference**

Core operations:
- `size(): number`
  - Returns the number of elements in the heap.
- `isEmpty(): boolean`
  - Returns true if the heap contains no elements.
- `peek(): T | undefined`
  - Returns the top-priority element without removing it.
- `toArray(): T[]`
  - Returns a shallow copy of the internal array.
- `clear(): void`
  - Removes all elements from the heap.
- `push(value: T): void`
  - Inserts a new value and restores heap order via `siftUp`.
- `pop(): T | undefined`
  - Removes and returns the top-priority element.
  - Returns `undefined` if the heap is empty.
- `replaceTop(value: T): T | undefined`
  - Replaces the top element with a new value and rebalances.
  - Returns the old top, or `undefined` if the heap was empty.

Advanced operations:
- `removeWhere(predicate: (value: T) => boolean): T | undefined`
  - Finds the first matching element and removes it.
- `remove(value: T): T | undefined`
  - Removes the first element that is `Object.is`-equal to the given value.
- `removeAt(index: number): T | undefined`
  - Removes the element at a specific index in the internal array.
- `updateAt(index: number): void`
  - Rebalances after an in-place mutation of an element.

**Heap Internals**

Key internal mechanics:
- `heapify()` builds a valid heap from an existing array in O(n).
- `siftUp()` restores heap order after insertion.
- `siftDown()` restores heap order after removal or replacement.
- `fixAt()` decides whether to `siftUp` or `siftDown` based on priority change.
- `parentIndex`, `leftChildIndex`, `rightChildIndex` implement array-based tree navigation.

Priority rules:
- The comparator returns a negative value when `a` has higher priority than `b`.
- This means smaller values come first for a min-heap comparator (`a - b`).
- For a max-heap comparator, the sign is reversed (`b - a`).

**Included Examples**

The bottom section of `index.ts` includes runnable examples:
- **Example 1:** Min-heap with numbers and `pop`/`peek`.
- **Example 2:** Priority queue with objects using a compound comparator.
- **Example 3:** Top-k largest elements using a min-heap as a fixed-size buffer.

Note: The examples execute immediately when `index.ts` is run, and they print to the console.

**Complexity Summary**

The typical time complexities for this implementation:
- `push`: O(log n)
- `pop`: O(log n)
- `peek`: O(1)
- `replaceTop`: O(log n)
- `removeAt`: O(log n)
- `remove` and `removeWhere`: O(n) to find, O(log n) to restore
- `heapify`: O(n)

**Using This Code**

This project does not include a build setup. You can:
- Import the classes into a TypeScript project and compile with your existing tooling.
- Run the file directly with a TypeScript runtime (for example, if you already use one in your environment).

