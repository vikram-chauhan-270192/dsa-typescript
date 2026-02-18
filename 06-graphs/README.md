https://chatgpt.com/share/69957896-7c74-800e-b2df-0fee95f860bc

# Graphs in TypeScript

This project is a compact, fully self-contained implementation of a generic graph data structure in TypeScript. It supports both directed and undirected graphs, weighted edges, and a set of common graph algorithms. The implementation is intentionally written in a single file to make it easy to read and study end-to-end.

**Project Files**
`/Users/vikramchauhan/Documents/Learning Projects/DSA/typescript/06-graphs/index.ts`
Implements the entire graph library and includes a runnable usage example at the bottom of the file.
`/Users/vikramchauhan/Documents/Learning Projects/DSA/typescript/06-graphs/README.md`
This documentation file. It explains the design, APIs, and algorithms in `index.ts`.

## File: index.ts
**Purpose**
Defines a generic graph class (`Graph<T>`) that can store arbitrary node types, manage weighted edges, and run multiple classic graph algorithms.

**High-level Structure**
`type NodeId = string;`
Every node is represented internally by a stable string ID. This allows the graph to store any node type while still using efficient Map-based lookups.

`GraphKind`
Defines whether the graph is `"directed"` or `"undirected"`. Many algorithms are restricted to one kind and will throw if misused.

`GraphOptions<T>`
Configuration for the graph:
`kind` is required.
`getId` is optional. If omitted, the graph supports primitive nodes (string, number, bigint) using a default ID extractor. For non-primitive nodes you must provide `getId`.

`Edge<T>` and `Neighbor`
`Edge<T>` is an external-friendly shape for edges that refer to nodes by value.
`Neighbor` is the internal representation used in adjacency lists, storing neighbor `NodeId` and weight.

### MinHeap (Priority Queue)
`class MinHeap<T>`
Used by Dijkstra’s algorithm to efficiently pull the next closest node.
Key behaviors:
`push` inserts and bubbles up.
`pop` removes the smallest element and bubbles down.
`compare` is injected so the heap is generic.

### Graph<T>
`class Graph<T>`
Core data structure with these internal fields:
`nodes: Map<NodeId, T>` stores the actual node values.
`adj: Map<NodeId, Map<NodeId, number>>` is the adjacency list, mapping each node to its neighbors and edge weights.
`getId: (node: T) => NodeId` converts a node to a stable string ID.

#### Core Operations
`addNode(node)`
Adds the node if it does not exist and initializes its adjacency list.

`hasNode(nodeOrId)`
Checks existence by node value or node ID.

`getNode(id)`
Returns the original node value for a given ID.

`removeNode(nodeOrId)`
Removes the node and all edges pointing to it and from it.

`addEdge(from, to, weight = 1)`
Adds a weighted edge.
Rejects negative weights because Dijkstra’s algorithm is included.
If the graph is undirected, it adds the reverse edge as well.

`removeEdge(from, to)`
Removes an edge and, if undirected, removes its reverse.

`getNeighbors(nodeOrId)`
Returns neighbors as `{ to, weight }` pairs.

`getNodeIds()`
Returns all node IDs in the graph.

`getEdges()`
Returns all edges in the graph as `{ from, to, weight }`.
In undirected graphs each edge appears twice (A->B and B->A), because the adjacency list stores both directions.

#### Traversals
`bfs(start, visit)`
Breadth-first search using a queue.
`visit` is called in BFS order.

`dfsIterative(start, visit)`
Depth-first search using an explicit stack.
Neighbors are pushed in reverse for a more deterministic traversal order.

`dfsRecursive(start, visit)`
Depth-first search using recursion.

#### Shortest Path
`dijkstra(start, end?)`
Computes shortest distances from `start` to all reachable nodes.
Returns:
`distances: Map<NodeId, number>` with `Infinity` for unreachable nodes.
`previous: Map<NodeId, NodeId | null>` to reconstruct paths.
`pathTo(target)` helper to retrieve the path as an array of node IDs.
If the optional `end` is provided, the algorithm stops early once the target is settled.
This implementation assumes all edge weights are non-negative.

#### Topological Sort
`topologicalSort()`
Only valid on directed graphs.
Uses Kahn’s algorithm (in-degree counting).
Throws if the graph contains a cycle.

#### Cycle Detection
`hasCycle()`
Dispatches to:
`hasCycleDirected()` for directed graphs using DFS with recursion stack detection.
`hasCycleUndirected()` for undirected graphs using parent tracking in DFS.

#### Connected Components
`connectedComponents()`
Only valid on undirected graphs.
Finds all connected components using DFS and returns them as arrays of node IDs.

#### Strongly Connected Components
`stronglyConnectedComponents()`
Only valid on directed graphs.
Uses Kosaraju’s algorithm:
First DFS pass to build finish order.
Transpose graph.
Second DFS pass in reverse finish order to collect SCCs.

### Usage Example (Bottom of index.ts)
The file ends with a runnable example using a `City` type. It:
Creates a directed graph.
Adds weighted edges between cities.
Runs BFS, DFS, Dijkstra, cycle detection, and topological sort.
Prints results to the console.

If you want to use this as a library instead of running the example, you can remove or comment out the example section.

## Complexity Notes
The following are standard time complexities with adjacency lists:
`addNode`, `hasNode`, `getNode`: O(1) average.
`addEdge`, `removeEdge`: O(1) average.
`bfs`, `dfs`: O(V + E).
`dijkstra` with a binary heap: O((V + E) log V).
`topologicalSort`: O(V + E).
`hasCycle`: O(V + E).
`connectedComponents`: O(V + E).
`stronglyConnectedComponents`: O(V + E).

## Running the Example
There is no build configuration included. You can run it in any TypeScript setup you prefer.
Common options:
Use `ts-node` to execute `index.ts` directly.
Compile with `tsc` and run the resulting JavaScript with Node.

If you compile with `tsc`, ensure your target includes `Map`, `Set`, and `bigint` support (for example, ES2015 or later).
