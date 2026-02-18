https://chatgpt.com/share/6995789d-d63c-800e-b294-367c7e303937

# Recursive BST (TypeScript)

An advanced, fully recursive Binary Search Tree (BST) implementation in TypeScript. The tree is generic, supports custom comparators, multiple duplicate-handling policies, and includes common utilities like traversals, validation, range queries, and pretty-printing.

## Project Structure

- `/Users/vikramchauhan/Documents/Learning Projects/DSA/typescript/09-recursive-bst/index.ts`  
  The entire BST implementation plus example usage in a single file.

## File-by-File Explanation

### `/Users/vikramchauhan/Documents/Learning Projects/DSA/typescript/09-recursive-bst/index.ts`

This file contains the full recursive BST implementation and demonstration code. It is organized into logical sections with comments for quick navigation.

#### 1) Types and Configuration

- `type Comparator<T>`  
  Function signature for comparing two values. Returns negative if `a < b`, positive if `a > b`, and `0` for equality.

- `type DuplicatePolicy = "ignore" | "count" | "right"`  
  Controls how duplicates are handled:
  - `ignore`: duplicate inserts are ignored (size does not change)
  - `count`: duplicates are stored as a count on the same node
  - `right`: duplicates are inserted into the right subtree

- `interface BSTOptions<T>`  
  Configuration passed to the `RecursiveBST` constructor:
  - `comparator?`: custom comparator
  - `duplicates?`: duplicate policy

#### 2) Internal Node Structure

- `class BSTNode<T>`  
  Internal node structure with:
  - `value`: stored value
  - `left` / `right`: child pointers
  - `count`: duplicate count (only meaningful for `duplicates = "count"`)

This node class is not exported; it is used only inside the BST implementation.

#### 3) Public BST Class

- `export class RecursiveBST<T> implements Iterable<T>`  
  The main data structure. It implements `Iterable<T>` so you can use it in `for...of` loops or spread it (`[...bst]`).

Key internal fields:
  - `root`: tree root node
  - `compare`: comparator function
  - `duplicates`: selected duplicate policy
  - `_size`: total element count (includes duplicates if `count` policy is used)

Constructor behavior:
  - Uses the provided comparator, or defaults to a basic `<` / `>` comparator
  - Defaults duplicate policy to `"ignore"`

#### 4) Core Operations

- `size` getter  
  Returns total element count. If duplicates are tracked via `count`, it includes them.

- `isEmpty()`  
  Returns `true` when the root is `null`.

##### Insert (Recursive)

- `insert(value)`  
  Public API; delegates to `insertRec`.

- `insertRec(node, value)`  
  Recursive insertion logic that respects the duplicate policy:
  - `ignore`: no change
  - `count`: increment node count
  - `right`: insert into right subtree

##### Search (Recursive)

- `contains(value)`  
  Returns `true` if a matching value exists.

- `find(value)`  
  Returns the matching value or `null`.

- `findNodeRec(node, value)`  
  Recursive node lookup using the comparator.

##### Min / Max

- `min()` / `max()`  
  Returns the smallest / largest value in the tree or `null` if empty.

- `minNode(node)` / `maxNode(node)`  
  Recursive descent to the leftmost or rightmost node.

##### Delete (Recursive)

- `delete(value)`  
  Deletes one instance of `value` and returns `true` if the size changed.

- `deleteRec(node, value)`  
  Handles all standard BST delete cases:
  1. Leaf node
  2. Single child
  3. Two children (replace with in-order successor)

If duplicates are stored with `count`, deletion decrements the count until it reaches 1, then removes the node structurally.

##### Height

- `height()`  
  Returns the height of the tree. By definition here:
  - empty tree: `-1`
  - leaf node: `0`

- `heightRec(node)`  
  Recursive height calculation.

##### Validation

- `isValidBST()`  
  Validates BST ordering using min/max bounds.

- `validateRec(node, min, max)`  
  Recursive validation with comparator-based ordering.

##### Traversals

All traversal methods are recursive and return arrays of values. If `count` is used, they output duplicates multiple times.

- `inOrder()` / `inOrderRec(...)`
- `preOrder()` / `preOrderRec(...)`
- `postOrder()` / `postOrderRec(...)`

##### Iterator (Generator)

- `[Symbol.iterator]()`  
  Enables iteration using `for...of` or spread syntax.

- `inOrderGen(node)`  
  Generator-based in-order traversal.

##### Range Query

- `range(low, high)`  
  Returns all values in `[low, high]`.

- `rangeRec(node, low, high, out)`  
  Recursive range traversal that skips irrelevant subtrees.

##### Utility

- `clear()`  
  Resets the tree to empty.

- `toString()` / `prettyPrintRec(...)`  
  Builds a multi-line string representation of the tree using a recursive pretty-printer. When `count` is active, nodes may display a multiplier suffix (for example, `value (x3)`).

#### 5) Example Usage

The bottom of the file includes:

- A numeric example using `duplicates: "count"`
- A custom comparator example using objects (compares by `id`)

Note: the example imports `RecursiveBST` from `"./RecursiveBST"`, but this repo only has `index.ts`. If you run this file as-is, you should either:
  - Remove the import and use the class directly in the same file, or
  - Rename/split the class into `RecursiveBST.ts` and update the import accordingly.

## Complexity Notes

- Average-case operations (insert, search, delete): `O(h)` where `h` is the tree height.  
  In a balanced tree, `h ~ log n`; in a skewed tree, `h ~ n`.

## How to Use (Minimal)

This repo does not include build tooling or a `tsconfig.json`. You can:
  - Compile `index.ts` with your preferred TypeScript setup, or
  - Run it directly with a TypeScript runtime (for example, `ts-node`) if you have one installed locally.

## Suggestions if You Extend This

- Split the class into its own module (for example, `RecursiveBST.ts`) and keep examples in a separate file.
- Add unit tests for all duplicate policies and delete edge cases.
