https://chatgpt.com/share/699573be-c2dc-800e-9edb-144f41f5bdf7

# Doubly Linked List (TypeScript)

A generic, iterable doubly linked list implementation with O(1) add/remove at both ends, O(1) insert-before/after with node references, and node-ownership safety checks.

## Project Structure

- `index.ts`
  - Complete implementation of the doubly linked list and node types, plus an example usage block at the bottom.
- `README.md`
  - Project documentation (this file).

## `index.ts` — Detailed Walkthrough

### Overview

This file exports two classes:

- `DoublyLinkedListNode<T>`: a list node that stores a value and links to neighbors.
- `DoublyLinkedList<T>`: the list itself, with mutation, search, iteration, and functional helpers.

It also contains a short example usage section at the bottom that runs when the file is executed directly.

### `DoublyLinkedListNode<T>`

**Purpose**: Represents a node in a doubly linked list, with ownership protection so a node can only be used with the list that created it.

**Fields**

- `value: T`
  - The payload stored in the node.
- `prev: DoublyLinkedListNode<T> | null`
  - Pointer to the previous node. `null` if this node is the head or detached.
- `next: DoublyLinkedListNode<T> | null`
  - Pointer to the next node. `null` if this node is the tail or detached.
- `#ownerId: symbol`
  - Private ownership marker. Each list instance has its own unique `Symbol`, and every node created by that list stores the same symbol. This prevents mixing nodes between lists.

**Constructor**

- `constructor(value: T, ownerId: symbol)`
  - Initializes the node with a value and an ownership marker. Only the list should call this via `createNode`.

**Method**

- `belongsTo(ownerId: symbol): boolean`
  - Returns `true` if the provided `ownerId` matches the node’s internal symbol. Used to enforce that a node belongs to the list being manipulated.

### `DoublyLinkedList<T>`

**Purpose**: Implements a doubly linked list with safe, constant-time insert/remove operations by node reference, and iterable traversal.

**Private State**

- `#head: DoublyLinkedListNode<T> | null`
  - First node in the list.
- `#tail: DoublyLinkedListNode<T> | null`
  - Last node in the list.
- `#size: number`
  - Count of nodes in the list.
- `#ownerId: symbol`
  - Unique symbol used to mark list ownership for nodes.

**Basic Properties**

- `get size(): number`
  - Returns the current node count.
- `get isEmpty(): boolean`
  - Returns `true` when `size === 0`.
- `get head(): DoublyLinkedListNode<T> | null`
  - Returns the current head node (or `null`).
- `get tail(): DoublyLinkedListNode<T> | null`
  - Returns the current tail node (or `null`).

**Node Factory**

- `createNode(value: T): DoublyLinkedListNode<T>`
  - Creates a node owned by this list. This ensures nodes cannot be inserted into the wrong list instance.

**Core O(1) Operations**

- `push(value: T): DoublyLinkedListNode<T>`
  - Creates and appends a node to the tail. Returns the new node.
- `pushNode(node: DoublyLinkedListNode<T>): DoublyLinkedListNode<T>`
  - Appends an existing, detached node to the tail (after ownership checks).
- `unshift(value: T): DoublyLinkedListNode<T>`
  - Creates and prepends a node to the head. Returns the new node.
- `unshiftNode(node: DoublyLinkedListNode<T>): DoublyLinkedListNode<T>`
  - Prepends an existing, detached node to the head.
- `pop(): T | undefined`
  - Removes the tail node and returns its value. Returns `undefined` if empty.
- `shift(): T | undefined`
  - Removes the head node and returns its value. Returns `undefined` if empty.

**Insert Operations (O(1) with node ref)**

- `insertAfter(target, value)` / `insertAfterNode(target, node)`
  - Inserts a new or existing node immediately after `target`. Updates tail if inserting after the current tail.
- `insertBefore(target, value)` / `insertBeforeNode(target, node)`
  - Inserts a new or existing node immediately before `target`. Updates head if inserting before the current head.

**Remove (O(1) with node ref)**

- `removeNode(node)`
  - Detaches `node` from the list in O(1). Updates head/tail as needed, and nulls the node’s `prev`/`next` to fully detach it.
- `clear()`
  - Iterates through the list to detach all nodes and resets head/tail/size.

**Searching (O(n))**

- `findNode(predicate)`
  - Returns the first node whose value satisfies the predicate; `null` if none.
- `find(predicate)`
  - Returns the first matching value; `undefined` if none.

**Conversion**

- `toArray()`
  - Returns a forward-order array of all values.
- `static fromArray(arr)`
  - Creates a new list and pushes each element from the array.

**Functional Helpers**

- `map(fn)`
  - Returns a new list with each element transformed by `fn`.
- `filter(fn)`
  - Returns a new list containing values where `fn` returns `true`.

**Iteration**

- `[Symbol.iterator]()`
  - Enables `for...of` iteration over values from head to tail.
- `valuesReverse()`
  - Iterates values from tail to head.
- `nodes()`
  - Iterates node references from head to tail.
- `nodesReverse()`
  - Iterates node references from tail to head.

**Internal Safety Checks**

- `#assertNodeOwnership(node)`
  - Throws if a node was created by a different list (ownership violation).
- `#assertNodeDetached(node)`
  - Throws if a node already has `prev/next` set or is the current head/tail, preventing accidental double insertion.
- `#assertNodeInList(node)`
  - Throws if a node is not recognized as part of this list. Uses pointer checks (no O(n) scan) for performance.

### Example Usage (bottom of `index.ts`)

The file ends with a short, runnable example that:

- Builds a list with `push` and `unshift`.
- Inserts after a node found by value.
- Removes a node by reference.
- Iterates in reverse.

If you run the file directly, this example will execute and log to the console.

## Complexity Summary

- `push`, `unshift`, `pop`, `shift`, `insertBefore/After`, `removeNode`: O(1)
- `find`, `findNode`, `toArray`, `map`, `filter`, iteration: O(n)

## Notes and Assumptions

- The implementation uses JavaScript private class fields (e.g., `#head`), so your TypeScript and runtime should support them.
- Nodes are intentionally “owned” by their list instance to prevent mixing nodes between lists or inserting an already-linked node.
