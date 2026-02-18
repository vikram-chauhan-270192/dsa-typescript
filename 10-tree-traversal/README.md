https://chatgpt.com/share/6995789f-f944-800e-8908-48547cb83f07

# Tree Traversal (TypeScript)

A small, focused TypeScript module that defines a generic tree structure and provides
robust traversal utilities for depth-first search (DFS) and breadth-first search (BFS).
It also includes a flexible visitor API that can stop traversal, skip children, or
replace values (if you choose to use the return value downstream).

This repository currently contains a single source file: `index.ts`.

## Project Structure

- `index.ts` — All types, traversal functions, and usage examples.

## File-by-File Detail

### `index.ts`

This file implements the entire tree traversal toolkit. It is organized into several
sections, each with a specific role.

#### 1) Core Tree Types

- `TreeNode<T>`
  - A generic tree node with:
    - `id: string` — unique identifier for the node.
    - `value: T` — payload of any type.
    - `children?: TreeNode<T>[]` — optional list of child nodes.
  - The optional `children` makes leaf nodes lightweight.

#### 2) Traversal Order Types

- `DFSOrder = "pre" | "in" | "post"`
  - `pre`: visit node before children.
  - `in`: visit node between children (supported for n-ary trees as “after first child”).
  - `post`: visit node after all children.

- `TraversalMode = "dfs" | "bfs"`
  - `dfs`: depth-first search.
  - `bfs`: breadth-first search (level order).

- `TraverseOptions`
  - `mode?: TraversalMode` — defaults to `"dfs"`.
  - `order?: DFSOrder` — defaults to `"pre"` (used only when `mode` is `"dfs"`).

#### 3) Visitor API

- `VisitorResult<R>`
  - A discriminated union that controls traversal flow:
    - `{ type: "continue" }` — normal traversal.
    - `{ type: "stop"; result?: R }` — halt traversal and return a result.
    - `{ type: "skipChildren" }` — do not visit this node’s children.
    - `{ type: "replaceValue"; value: R }` — a hook to return a replacement value
      (not used directly in traversal but useful for higher-level wrappers).

- `Visit`
  - Convenience helpers that build `VisitorResult` values:
    - `Visit.continue()`
    - `Visit.stop(result?)`
    - `Visit.skipChildren()`
    - `Visit.replaceValue(value)`

This API makes traversal logic composable and keeps the visitor functions clean.

#### 4) DFS Traversal (Iterative)

- `traverseDFS<T, R = void>(root, order, visitor): R | undefined`
  - Implements depth-first traversal without recursion using a stack.
  - Supports `pre`, `in`, and `post` orders.
  - Tracks a frame with:
    - `node`, `depth`, `parent`
    - `state` (`"enter"` / `"exit"`) to know when to process the node
    - `childIndex` to iterate children
  - For `in` order on n-ary trees:
    - Visits after the first child (`childIndex === 1`).
    - If a node has no children, it visits immediately.
  - Returns early if visitor returns `Visit.stop(...)`.
  - Skips subtree if visitor returns `Visit.skipChildren()`.

#### 5) BFS Traversal (Queue-Based)

- `traverseBFS<T, R = void>(root, visitor): R | undefined`
  - Traverses level-by-level using a queue.
  - Returns early on `Visit.stop(...)`.
  - Skips enqueuing children on `Visit.skipChildren()`.

#### 6) Unified Traversal Entry Point

- `traverseTree<T, R = void>(root, visitor, options): R | undefined`
  - Normalizes traversal configuration.
  - Routes to `traverseBFS` or `traverseDFS` based on `options.mode`.
  - Defaults: `mode = "dfs"`, `order = "pre"`.

#### 7) Async Traversal

- `traverseTreeAsync<T, R = void>(root, visitor, options): Promise<R | undefined>`
  - Asynchronous equivalent of `traverseTree`.
  - Supports both BFS and DFS.
  - DFS is implemented iteratively to avoid recursion depth issues.
  - Lets the visitor return either a `VisitorResult` or a `Promise<VisitorResult>`.

#### 8) Usage Examples (at the bottom of the file)

The file includes practical examples demonstrating real usage patterns:

- **Example A — Find a node in DFS pre-order**
  - Stops traversal on the first match.

- **Example B — Find the shallowest match (BFS)**
  - Uses BFS to find the closest match by depth.

- **Example C — Skip entire subtrees**
  - Demonstrates `Visit.skipChildren()`.

- **Example D — Async validation traversal**
  - Uses `traverseTreeAsync` to simulate async validation with `fakeDbCheck`.

Notes about the examples:
- `root` is assumed to be an existing `TreeNode<T>` instance in your code.
- `fakeDbCheck` is a placeholder for some async validation function.
- These examples are illustrative and not runnable as-is without providing those values.

## Quick Usage Sketch

Below is a minimal structure to get you started:

```ts
import { TreeNode, Visit, traverseTree } from "./index";

const root: TreeNode<string> = {
  id: "root",
  value: "Root",
  children: [
    { id: "a", value: "A" },
    { id: "b", value: "B", children: [{ id: "b1", value: "B1" }] },
  ],
};

const result = traverseTree(
  root,
  (node) => (node.id === "b1" ? Visit.stop(node) : Visit.continue()),
  { mode: "dfs", order: "pre" }
);

console.log(result);
```

## Design Notes

- **Iterative traversal** avoids stack overflows on very deep trees.
- **Visitor control flow** allows early exit and subtree skipping without manual state.
- **Generic typing** keeps the API usable across any payload types.

## What’s Next (Optional)

If you want to expand this project, consider:

- Adding a `TreeBuilder` helper for easy construction.
- Adding unit tests to validate DFS/BFS orders and edge cases.
- Adding a `mapTree` function that applies `replaceValue` in a transform pipeline.
