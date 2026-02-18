https://chatgpt.com/share/69957214-7868-800e-b9df-622e3617be05

# Linked List (TypeScript)

**Overview**
This project contains a single-file, fully-typed implementation of a generic singly linked list in TypeScript. It includes common list operations, index-based access, in-place reversal, and iterable support, along with example usage at the bottom of the file.

**Project Structure**
`/Users/vikramchauhan/Documents/Learning Projects/DSA/typescript/linked-list/index.ts` is the entire implementation and demo.

**File Explanations**
`/Users/vikramchauhan/Documents/Learning Projects/DSA/typescript/linked-list/index.ts`
This file defines both the node structure and the linked list API, then demonstrates usage.

`LinkedListNode<T>`
Represents a single node in the list.
Each node stores `value: T` and a pointer to `next`, which is either another node or `null` if it is the tail.
The constructor takes the node value and initializes `next` to `null`.

`LinkedList<T>`
The main list class, implemented as a singly linked list with `head`, `tail`, and a private `_size` counter.
The class implements `Iterable<T>` so it can be used in `for...of` loops and spread into arrays.
The list is generic, so it can hold values of any type `T`.

Core state
`head` points to the first node, `tail` points to the last node, and `_size` tracks the number of nodes.
Keeping `tail` enables O(1) appends with `push`.

Getters
`size` exposes `_size` as a read-only count.
`isEmpty` is `true` when `_size` is zero.
`peekFirst` returns the head value without removal.
`peekLast` returns the tail value without removal.

Core operations (append/prepend/remove ends)
`push(value)` appends to the end in O(1), updating `tail` and `head` when the list is empty.
`unshift(value)` prepends to the start in O(1), updating `head` and `tail` when the list is empty.
`shift()` removes the head in O(1), updates `head`, and clears `tail` when the list becomes empty.
`pop()` removes the tail in O(n) because the list is singly linked and must find the node before `tail`.

Index operations
`get(index)` returns the value at a zero-based index or `undefined` if out of bounds.
`set(index, value)` replaces the value at an index and returns `true` on success.
`insertAt(index, value)` inserts a node at an index, handling `0` as `unshift` and `size` as `push`.
`removeAt(index)` removes and returns the value at an index, handling `0` as `shift` and updating `tail` if needed.

Search and find
`find(predicate)` scans the list and returns the first value matching the predicate.
`indexOf(value, equals)` returns the index of the first match or `-1`, using `Object.is` by default or a custom comparator.

Reverse
`reverse()` reverses the list in place in O(n), updating `head` and `tail` and rewiring `next` pointers.

Utilities
`clear()` resets the list to empty.
`toArray()` collects all values into a standard array.
`fromArray(values)` appends values from any iterable, preserving order.

Iterable support
`[Symbol.iterator]()` yields values from `head` to `tail`, enabling `for...of` loops.

Private helper
`getNode(index)` walks the list to return the node at an index or `null` if out of range.
All index-based methods rely on this to centralize bounds checking.

Example usage
At the bottom of the file, the list is constructed and manipulated with `push`, `unshift`, `pop`, `shift`, `insertAt`, `reverse`, and `for...of`.
These examples print intermediate results to show list behavior.

**Complexity Summary**
`push`, `unshift`, `shift`, `peekFirst`, `peekLast`, `size`, `isEmpty`: O(1)
`pop`, `get`, `set`, `insertAt`, `removeAt`, `find`, `indexOf`, `reverse`, `toArray`: O(n)

**Usage Notes**
The file exports `LinkedList<T>`, but it also executes example code at the bottom.
If you want to use this as a library module, remove or comment out the example usage to avoid side effects on import.

**Running the Example**
This project does not include a TypeScript configuration or package setup.
If you want to run the example locally, compile `index.ts` with `tsc` or run it with a TypeScript runner such as `ts-node`.
