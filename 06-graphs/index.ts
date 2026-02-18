/* ============================================================
   Advanced Graph Implementation in TypeScript
   - Generic nodes with an ID extractor
   - Directed / undirected
   - Weighted edges
   - Algorithms:
       BFS, DFS, Dijkstra, Topo Sort,
       Cycle Detection, Components, SCC
============================================================ */

type NodeId = string;

export type GraphKind = "directed" | "undirected";

export interface GraphOptions<T> {
    kind: GraphKind;

    /**
     * Used to convert any node into a stable string ID.
     * For strings/numbers, you can use default.
     */
    getId?: (node: T) => NodeId;
}

export interface Edge<T> {
    from: T;
    to: T;
    weight: number;
}

export interface Neighbor {
    to: NodeId;
    weight: number;
}

/**
 * A MinHeap / PriorityQueue for Dijkstra.
 */
class MinHeap<T> {
    private data: T[] = [];

    constructor(private compare: (a: T, b: T) => number) {}

    get size() {
        return this.data.length;
    }

    isEmpty() {
        return this.data.length === 0;
    }

    peek(): T | undefined {
        return this.data[0];
    }

    push(value: T) {
        this.data.push(value);
        this.bubbleUp(this.data.length - 1);
    }

    pop(): T | undefined {
        if (this.data.length === 0) return undefined;
        const top = this.data[0];
        const last = this.data.pop()!;
        if (this.data.length > 0) {
            this.data[0] = last;
            this.bubbleDown(0);
        }
        return top;
    }

    private bubbleUp(i: number) {
        while (i > 0) {
            const p = Math.floor((i - 1) / 2);
            if (this.compare(this.data[i], this.data[p]) >= 0) break;
            [this.data[i], this.data[p]] = [this.data[p], this.data[i]];
            i = p;
        }
    }

    private bubbleDown(i: number) {
        const n = this.data.length;
        while (true) {
            const left = i * 2 + 1;
            const right = i * 2 + 2;
            let smallest = i;

            if (left < n && this.compare(this.data[left], this.data[smallest]) < 0) {
                smallest = left;
            }
            if (right < n && this.compare(this.data[right], this.data[smallest]) < 0) {
                smallest = right;
            }

            if (smallest === i) break;
            [this.data[i], this.data[smallest]] = [this.data[smallest], this.data[i]];
            i = smallest;
        }
    }
}

export class Graph<T> {
    private kind: GraphKind;

    /**
     * nodeId -> nodeValue
     */
    private nodes = new Map<NodeId, T>();

    /**
     * nodeId -> (neighborId -> weight)
     */
    private adj = new Map<NodeId, Map<NodeId, number>>();

    private getId: (node: T) => NodeId;

    constructor(options: GraphOptions<T>) {
        this.kind = options.kind;

        this.getId =
            options.getId ??
            ((node: T) => {
                // Default safe-ish behavior for primitive types
                if (typeof node === "string") return node;
                if (typeof node === "number") return String(node);
                if (typeof node === "bigint") return String(node);
                throw new Error(
                    "Graph: You must provide getId() for non-primitive node types."
                );
            });
    }

    /* ================================
       Core Graph Operations
    ================================= */

    addNode(node: T): NodeId {
        const id = this.getId(node);
        if (!this.nodes.has(id)) {
            this.nodes.set(id, node);
            this.adj.set(id, new Map());
        }
        return id;
    }

    hasNode(nodeOrId: T | NodeId): boolean {
        const id = typeof nodeOrId === "string" ? nodeOrId : this.getId(nodeOrId);
        return this.nodes.has(id);
    }

    getNode(id: NodeId): T | undefined {
        return this.nodes.get(id);
    }

    removeNode(nodeOrId: T | NodeId): boolean {
        const id = typeof nodeOrId === "string" ? nodeOrId : this.getId(nodeOrId);

        if (!this.nodes.has(id)) return false;

        // remove all edges pointing to this node
        for (const [, neighbors] of this.adj) {
            neighbors.delete(id);
        }

        // remove outgoing edges
        this.adj.delete(id);

        // remove node
        this.nodes.delete(id);

        return true;
    }

    addEdge(from: T, to: T, weight = 1): void {
        if (weight < 0) throw new Error("Graph: Negative weights not allowed here.");

        const fromId = this.addNode(from);
        const toId = this.addNode(to);

        this.adj.get(fromId)!.set(toId, weight);

        if (this.kind === "undirected") {
            this.adj.get(toId)!.set(fromId, weight);
        }
    }

    removeEdge(from: T | NodeId, to: T | NodeId): boolean {
        const fromId = typeof from === "string" ? from : this.getId(from);
        const toId = typeof to === "string" ? to : this.getId(to);

        const neighbors = this.adj.get(fromId);
        if (!neighbors) return false;

        const existed = neighbors.delete(toId);

        if (this.kind === "undirected") {
            this.adj.get(toId)?.delete(fromId);
        }

        return existed;
    }

    getNeighbors(nodeOrId: T | NodeId): Neighbor[] {
        const id = typeof nodeOrId === "string" ? nodeOrId : this.getId(nodeOrId);
        const neighbors = this.adj.get(id);
        if (!neighbors) return [];

        return [...neighbors.entries()].map(([to, weight]) => ({ to, weight }));
    }

    getNodeIds(): NodeId[] {
        return [...this.nodes.keys()];
    }

    getEdges(): Array<{ from: NodeId; to: NodeId; weight: number }> {
        const edges: Array<{ from: NodeId; to: NodeId; weight: number }> = [];

        for (const [from, neighbors] of this.adj.entries()) {
            for (const [to, weight] of neighbors.entries()) {
                edges.push({ from, to, weight });
            }
        }

        return edges;
    }

    /* ================================
       Traversals
    ================================= */

    bfs(start: T | NodeId, visit: (node: T, id: NodeId) => void): void {
        const startId = typeof start === "string" ? start : this.getId(start);
        if (!this.nodes.has(startId)) return;

        const visited = new Set<NodeId>();
        const q: NodeId[] = [startId];
        visited.add(startId);

        while (q.length) {
            const id = q.shift()!;
            const node = this.nodes.get(id)!;
            visit(node, id);

            for (const neighbor of this.adj.get(id)!.keys()) {
                if (!visited.has(neighbor)) {
                    visited.add(neighbor);
                    q.push(neighbor);
                }
            }
        }
    }

    dfsIterative(start: T | NodeId, visit: (node: T, id: NodeId) => void): void {
        const startId = typeof start === "string" ? start : this.getId(start);
        if (!this.nodes.has(startId)) return;

        const visited = new Set<NodeId>();
        const stack: NodeId[] = [startId];

        while (stack.length) {
            const id = stack.pop()!;
            if (visited.has(id)) continue;

            visited.add(id);
            visit(this.nodes.get(id)!, id);

            // push neighbors in reverse for deterministic-ish traversal
            const neighbors = [...this.adj.get(id)!.keys()].reverse();
            for (const n of neighbors) {
                if (!visited.has(n)) stack.push(n);
            }
        }
    }

    dfsRecursive(start: T | NodeId, visit: (node: T, id: NodeId) => void): void {
        const startId = typeof start === "string" ? start : this.getId(start);
        if (!this.nodes.has(startId)) return;

        const visited = new Set<NodeId>();

        const dfs = (id: NodeId) => {
            visited.add(id);
            visit(this.nodes.get(id)!, id);

            for (const n of this.adj.get(id)!.keys()) {
                if (!visited.has(n)) dfs(n);
            }
        };

        dfs(startId);
    }

    /* ================================
       Shortest Path (Dijkstra)
    ================================= */

    dijkstra(
        start: T | NodeId,
        end?: T | NodeId
    ): {
        distances: Map<NodeId, number>;
        previous: Map<NodeId, NodeId | null>;
        pathTo: (target: T | NodeId) => NodeId[];
    } {
        const startId = typeof start === "string" ? start : this.getId(start);
        if (!this.nodes.has(startId)) {
            throw new Error("Dijkstra: start node not in graph.");
        }

        const distances = new Map<NodeId, number>();
        const previous = new Map<NodeId, NodeId | null>();

        for (const id of this.nodes.keys()) {
            distances.set(id, Infinity);
            previous.set(id, null);
        }

        distances.set(startId, 0);

        const pq = new MinHeap<{ id: NodeId; dist: number }>((a, b) => a.dist - b.dist);
        pq.push({ id: startId, dist: 0 });

        const targetId =
            end == null ? undefined : typeof end === "string" ? end : this.getId(end);

        while (!pq.isEmpty()) {
            const current = pq.pop()!;
            const currentId = current.id;

            // Skip stale entries
            if (current.dist !== distances.get(currentId)) continue;

            if (targetId && currentId === targetId) break;

            for (const [neighborId, weight] of this.adj.get(currentId)!.entries()) {
                const newDist = distances.get(currentId)! + weight;

                if (newDist < distances.get(neighborId)!) {
                    distances.set(neighborId, newDist);
                    previous.set(neighborId, currentId);
                    pq.push({ id: neighborId, dist: newDist });
                }
            }
        }

        const pathTo = (target: T | NodeId): NodeId[] => {
            const targetId = typeof target === "string" ? target : this.getId(target);
            if (!this.nodes.has(targetId)) return [];

            const path: NodeId[] = [];
            let cur: NodeId | null = targetId;

            while (cur) {
                path.push(cur);
                cur = previous.get(cur) ?? null;
            }

            path.reverse();

            if (path[0] !== startId) return []; // unreachable
            return path;
        };

        return { distances, previous, pathTo };
    }

    /* ================================
       Topological Sort (Directed only)
    ================================= */

    topologicalSort(): NodeId[] {
        if (this.kind !== "directed") {
            throw new Error("Topological sort only works for directed graphs.");
        }

        const inDegree = new Map<NodeId, number>();
        for (const id of this.nodes.keys()) inDegree.set(id, 0);

        for (const [from, neighbors] of this.adj.entries()) {
            for (const to of neighbors.keys()) {
                inDegree.set(to, (inDegree.get(to) ?? 0) + 1);
            }
        }

        const q: NodeId[] = [];
        for (const [id, deg] of inDegree.entries()) {
            if (deg === 0) q.push(id);
        }

        const result: NodeId[] = [];

        while (q.length) {
            const id = q.shift()!;
            result.push(id);

            for (const to of this.adj.get(id)!.keys()) {
                inDegree.set(to, inDegree.get(to)! - 1);
                if (inDegree.get(to) === 0) q.push(to);
            }
        }

        if (result.length !== this.nodes.size) {
            throw new Error("Topological sort failed: graph contains a cycle.");
        }

        return result;
    }

    /* ================================
       Cycle Detection
    ================================= */

    hasCycle(): boolean {
        return this.kind === "directed"
            ? this.hasCycleDirected()
            : this.hasCycleUndirected();
    }

    private hasCycleDirected(): boolean {
        const visited = new Set<NodeId>();
        const inStack = new Set<NodeId>();

        const dfs = (id: NodeId): boolean => {
            visited.add(id);
            inStack.add(id);

            for (const n of this.adj.get(id)!.keys()) {
                if (!visited.has(n)) {
                    if (dfs(n)) return true;
                } else if (inStack.has(n)) {
                    return true;
                }
            }

            inStack.delete(id);
            return false;
        };

        for (const id of this.nodes.keys()) {
            if (!visited.has(id)) {
                if (dfs(id)) return true;
            }
        }

        return false;
    }

    private hasCycleUndirected(): boolean {
        const visited = new Set<NodeId>();

        const dfs = (id: NodeId, parent: NodeId | null): boolean => {
            visited.add(id);

            for (const n of this.adj.get(id)!.keys()) {
                if (!visited.has(n)) {
                    if (dfs(n, id)) return true;
                } else if (n !== parent) {
                    return true;
                }
            }

            return false;
        };

        for (const id of this.nodes.keys()) {
            if (!visited.has(id)) {
                if (dfs(id, null)) return true;
            }
        }

        return false;
    }

    /* ================================
       Connected Components (Undirected)
    ================================= */

    connectedComponents(): NodeId[][] {
        if (this.kind !== "undirected") {
            throw new Error("Connected components only works for undirected graphs.");
        }

        const visited = new Set<NodeId>();
        const components: NodeId[][] = [];

        for (const id of this.nodes.keys()) {
            if (visited.has(id)) continue;

            const component: NodeId[] = [];
            const stack = [id];
            visited.add(id);

            while (stack.length) {
                const cur = stack.pop()!;
                component.push(cur);

                for (const n of this.adj.get(cur)!.keys()) {
                    if (!visited.has(n)) {
                        visited.add(n);
                        stack.push(n);
                    }
                }
            }

            components.push(component);
        }

        return components;
    }

    /* ================================
       Strongly Connected Components
       Kosaraju (Directed)
    ================================= */

    stronglyConnectedComponents(): NodeId[][] {
        if (this.kind !== "directed") {
            throw new Error("SCC only works for directed graphs.");
        }

        const visited = new Set<NodeId>();
        const order: NodeId[] = [];

        const dfs1 = (id: NodeId) => {
            visited.add(id);
            for (const n of this.adj.get(id)!.keys()) {
                if (!visited.has(n)) dfs1(n);
            }
            order.push(id);
        };

        for (const id of this.nodes.keys()) {
            if (!visited.has(id)) dfs1(id);
        }

        // transpose graph adjacency
        const transpose = new Map<NodeId, NodeId[]>();
        for (const id of this.nodes.keys()) transpose.set(id, []);

        for (const [from, neighbors] of this.adj.entries()) {
            for (const to of neighbors.keys()) {
                transpose.get(to)!.push(from);
            }
        }

        // second pass
        visited.clear();
        const sccs: NodeId[][] = [];

        const dfs2 = (id: NodeId, bucket: NodeId[]) => {
            visited.add(id);
            bucket.push(id);
            for (const n of transpose.get(id)!) {
                if (!visited.has(n)) dfs2(n, bucket);
            }
        };

        for (let i = order.length - 1; i >= 0; i--) {
            const id = order[i];
            if (!visited.has(id)) {
                const bucket: NodeId[] = [];
                dfs2(id, bucket);
                sccs.push(bucket);
            }
        }

        return sccs;
    }
}

// Usage example:

type City = {
    code: string;
    name: string;
};

const graph = new Graph<City>({
    kind: "directed",
    getId: (c) => c.code,
});

const DEL: City = { code: "DEL", name: "Delhi" };
const BLR: City = { code: "BLR", name: "Bangalore" };
const BOM: City = { code: "BOM", name: "Mumbai" };
const HYD: City = { code: "HYD", name: "Hyderabad" };
const CHE: City = { code: "CHE", name: "Chennai" };

graph.addEdge(DEL, BOM, 5);
graph.addEdge(DEL, BLR, 10);
graph.addEdge(BOM, HYD, 3);
graph.addEdge(HYD, CHE, 4);
graph.addEdge(BLR, CHE, 2);

console.log("BFS from DEL:");
graph.bfs(DEL, (node) => console.log(node.code));

console.log("\nDFS iterative from DEL:");
graph.dfsIterative(DEL, (node) => console.log(node.code));

console.log("\nDijkstra DEL -> CHE:");
const { distances, pathTo } = graph.dijkstra(DEL);

console.log("Distance to CHE:", distances.get("CHE"));
console.log("Path:", pathTo("CHE"));

console.log("\nCycle?", graph.hasCycle());

console.log("\nTopological sort:");
console.log(graph.topologicalSort());