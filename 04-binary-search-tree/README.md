https://chatgpt.com/share/699574d5-9140-800e-85dd-ba9dd05164bb

# Binary Search Tree (TypeScript)

This project contains a single-file, generic Binary Search Tree (BST) implementation written in TypeScript. It supports custom comparators, multiple duplicate-handling strategies, full delete semantics, several traversal styles, and range/bound queries. The file also includes runnable usage examples at the bottom.

**Project Structure**
- `/Users/vikramchauhan/Documents/Learning Projects/DSA/typescript/binary-search-tree/index.ts` — Implementation + usage examples.
- `/Users/vikramchauhan/Documents/Learning Projects/DSA/typescript/binary-search-tree/README.md` — This documentation.

**`index.ts` — Implementation Walkthrough**

**High-Level Organization**
The file is a self-contained module with:
1. Type aliases and configuration interfaces.
2. An internal node class.
3. The public `BinarySearchTree<T>` class.
4. Usage examples at the bottom.

**Types and Configuration**
- `Comparator<T>`: `(a: T, b: T) => number`. Used for ordering; return `< 0`, `0`, or `> 0`.
- `DuplicateStrategy`: `"reject" | "count" | "allow-right"`.
- `BSTOptions<T>`: Optional constructor configuration:
  - `comparator`: custom ordering for non-primitive types.
  - `duplicates`: strategy for handling equal values.

**Internal Node Representation**
- `BSTNode<T>` stores:
  - `value`: the node’s value.
  - `left` and `right` children.
  - `count`: a multiplicity counter used only when `duplicates: "count"` is selected.

**Public Class: `BinarySearchTree<T>`**
The main export implements `Iterable<T>`, so you can loop over the tree directly.

**Constructor**
- `new BinarySearchTree<T>(options?: BSTOptions<T>)`
  - Uses a default comparator (`<`, `>`) if none is provided.
  - Defaults to `duplicates: "reject"`.

**Duplicate Strategies**
- `reject`: duplicate inserts return `false` and do not change the tree.
- `count`: duplicates increment `node.count` and are emitted multiple times in traversals.
- `allow-right`: equal values are inserted into the right subtree as distinct nodes.

**Public API (Behavior Summary)**
| Method | Purpose | Notes |
| --- | --- | --- |
| `isEmpty()` | Check if tree is empty | `true` when `root` is `null`. |
| `clear()` | Remove all nodes | Sets `root` to `null`. |
| `insert(value)` | Insert a value | Honors duplicate strategy; returns `true` on insertion. |
| `contains(value)` | Membership test | Uses comparator. |
| `min()` / `max()` | Get smallest / largest value | `null` when empty. |
| `height()` | Tree height | Returns `-1` for an empty tree, `0` for a single node. |
| `delete(value)` | Delete a value | Returns `true` if deletion occurred. |
| `toArray()` | Sorted values | In-order traversal. |
| `isValidBST()` | Validate ordering | Enforces strict ordering via comparator. |
| `inOrder()` | Generator traversal | Yields sorted values. |
| `preOrder()` | Generator traversal | Root-first. |
| `postOrder()` | Generator traversal | Root-last. |
| `levelOrder()` | Generator traversal | Breadth-first. |
| `[Symbol.iterator]()` | Iteration support | Same as `inOrder()`. |
| `lowerBound(target)` | Smallest value `>= target` | Returns `null` if no candidate. |
| `upperBound(target)` | Smallest value `> target` | Returns `null` if no candidate. |
| `range(low, high)` | Values within `[low, high]` | Inclusive range, sorted. |

**Traversal Details**
All traversals are implemented as generators and respect the `count` duplicate strategy by yielding a value `count` times. This means `toArray()` and direct iteration (`for...of`) include duplicates when `duplicates: "count"` is enabled.

**Bounds and Range Queries**
- `lowerBound(target)` and `upperBound(target)` perform a standard BST walk to track candidate nodes.
- `range(low, high)` collects values in sorted order using a selective in-order traversal.

**Deletion Logic**
Deletion supports all standard BST cases:
- Leaf node: removed directly.
- Single child: child replaces the node.
- Two children: node is replaced with its in-order successor (minimum of right subtree).

When using `duplicates: "count"`, deletion decrements the count first and only removes the node when `count` reaches `1` and the value is deleted again.

**Validation Caveat**
`isValidBST()` enforces strict ordering (`left < node < right`). This means:
- It works naturally for `"reject"` and `"count"`.
- It will report `false` if you use `"allow-right"` and insert duplicates as separate nodes, because equal values are not considered strictly greater.

**Usage Examples**
The bottom of the file demonstrates:
- Basic numeric BST usage.
- Duplicate handling with `"count"`.
- Custom comparator for objects.

Note: The examples currently declare `const bst` twice in the same scope. To run all examples in a single execution, rename one of the variables or separate the examples.

**Complexity Notes**
For balanced trees, most operations (`insert`, `delete`, `contains`, `lowerBound`, `upperBound`) are `O(log n)`. In the worst case (degenerate tree), these degrade to `O(n)`. Traversals are `O(n)` by design.

**`README.md`**
This file documents the project and provides a file-by-file explanation.
