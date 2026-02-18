// Core Tree Types (Generic + Safe)

export type TreeNode<T> = {
    id: string;
    value: T;
    children?: TreeNode<T>[];
};

// Traversal Order Types

export type DFSOrder = "pre" | "in" | "post";
export type TraversalMode = "dfs" | "bfs";

export type TraverseOptions = {
    mode?: TraversalMode;
    order?: DFSOrder; // only used for dfs
};


// Visitor API (Advanced)

export type VisitorResult<R> =
    | { type: "continue" }
    | { type: "stop"; result?: R }
    | { type: "skipChildren" }
    | { type: "replaceValue"; value: R };

export const Visit = {
    continue: <R = never>(): VisitorResult<R> => ({ type: "continue" }),
    stop: <R = never>(result?: R): VisitorResult<R> => ({ type: "stop", result }),
    skipChildren: <R = never>(): VisitorResult<R> => ({ type: "skipChildren" }),
    replaceValue: <R>(value: R): VisitorResult<R> => ({ type: "replaceValue", value }),
};

// DFS Traversal (Iterative + Supports pre/in/post)

export function traverseDFS<T, R = void>(
    root: TreeNode<T>,
    order: DFSOrder,
    visitor: (node: TreeNode<T>, depth: number, parent: TreeNode<T> | null) => VisitorResult<R>
): R | undefined {
    type Frame = {
        node: TreeNode<T>;
        depth: number;
        parent: TreeNode<T> | null;
        state: "enter" | "exit";
        childIndex: number;
    };

    const stack: Frame[] = [
        { node: root, depth: 0, parent: null, state: "enter", childIndex: 0 },
    ];

    while (stack.length) {
        const top = stack[stack.length - 1];
        const children = top.node.children ?? [];

        // PRE
        if (top.state === "enter") {
            if (order === "pre") {
                const res = visitor(top.node, top.depth, top.parent);

                if (res.type === "stop") return res.result;
                if (res.type === "skipChildren") {
                    stack.pop();
                    continue;
                }
            }

            // In-order only makes sense for binary trees,
            // but we support it as: visit after first child.
            top.state = "exit";
        }

        // IN (after first child, before remaining)
        if (order === "in") {
            if (top.childIndex === 1) {
                const res = visitor(top.node, top.depth, top.parent);

                if (res.type === "stop") return res.result;
                if (res.type === "skipChildren") {
                    stack.pop();
                    continue;
                }
            }
        }

        // Process children
        if (top.childIndex < children.length) {
            const child = children[top.childIndex++];
            stack.push({
                node: child,
                depth: top.depth + 1,
                parent: top.node,
                state: "enter",
                childIndex: 0,
            });
            continue;
        }

        // POST (after children)
        if (order === "post") {
            const res = visitor(top.node, top.depth, top.parent);
            if (res.type === "stop") return res.result;
        }

        // For IN-order, if node has 0 children, visit immediately
        if (order === "in" && children.length === 0) {
            const res = visitor(top.node, top.depth, top.parent);
            if (res.type === "stop") return res.result;
        }

        stack.pop();
    }

    return undefined;
}


// BFS Traversal (Queue-based, Level Order)

export function traverseBFS<T, R = void>(
    root: TreeNode<T>,
    visitor: (node: TreeNode<T>, depth: number, parent: TreeNode<T> | null) => VisitorResult<R>
): R | undefined {
    const queue: Array<{ node: TreeNode<T>; depth: number; parent: TreeNode<T> | null }> = [
        { node: root, depth: 0, parent: null },
    ];

    while (queue.length) {
        const current = queue.shift()!;
        const res = visitor(current.node, current.depth, current.parent);

        if (res.type === "stop") return res.result;
        if (res.type === "skipChildren") continue;

        const children = current.node.children ?? [];
        for (const child of children) {
            queue.push({ node: child, depth: current.depth + 1, parent: current.node });
        }
    }

    return undefined;
}


// Unified Traversal Function

export function traverseTree<T, R = void>(
    root: TreeNode<T>,
    visitor: (node: TreeNode<T>, depth: number, parent: TreeNode<T> | null) => VisitorResult<R>,
    options: TraverseOptions = {}
): R | undefined {
    const mode = options.mode ?? "dfs";

    if (mode === "bfs") {
        return traverseBFS(root, visitor);
    }

    const order = options.order ?? "pre";
    return traverseDFS(root, order, visitor);
}


// Async Traversal (🔥 real-world useful)

export async function traverseTreeAsync<T, R = void>(
    root: TreeNode<T>,
    visitor: (
        node: TreeNode<T>,
        depth: number,
        parent: TreeNode<T> | null
    ) => Promise<VisitorResult<R>> | VisitorResult<R>,
    options: TraverseOptions = {}
): Promise<R | undefined> {
    const mode = options.mode ?? "dfs";
    const order = options.order ?? "pre";

    if (mode === "bfs") {
        const queue: Array<{ node: TreeNode<T>; depth: number; parent: TreeNode<T> | null }> = [
            { node: root, depth: 0, parent: null },
        ];

        while (queue.length) {
            const current = queue.shift()!;
            const res = await visitor(current.node, current.depth, current.parent);

            if (res.type === "stop") return res.result;
            if (res.type === "skipChildren") continue;

            const children = current.node.children ?? [];
            for (const child of children) {
                queue.push({ node: child, depth: current.depth + 1, parent: current.node });
            }
        }

        return undefined;
    }

    // DFS iterative async
    type Frame = {
        node: TreeNode<T>;
        depth: number;
        parent: TreeNode<T> | null;
        entered: boolean;
        childIndex: number;
        visitedIn: boolean;
    };

    const stack: Frame[] = [
        { node: root, depth: 0, parent: null, entered: false, childIndex: 0, visitedIn: false },
    ];

    while (stack.length) {
        const top = stack[stack.length - 1];
        const children = top.node.children ?? [];

        // PRE
        if (!top.entered) {
            top.entered = true;

            if (order === "pre") {
                const res = await visitor(top.node, top.depth, top.parent);
                if (res.type === "stop") return res.result;
                if (res.type === "skipChildren") {
                    stack.pop();
                    continue;
                }
            }
        }

        // IN
        if (order === "in" && !top.visitedIn) {
            if (children.length === 0 || top.childIndex === 1) {
                top.visitedIn = true;
                const res = await visitor(top.node, top.depth, top.parent);
                if (res.type === "stop") return res.result;
                if (res.type === "skipChildren") {
                    stack.pop();
                    continue;
                }
            }
        }

        // Children
        if (top.childIndex < children.length) {
            const child = children[top.childIndex++];
            stack.push({
                node: child,
                depth: top.depth + 1,
                parent: top.node,
                entered: false,
                childIndex: 0,
                visitedIn: false,
            });
            continue;
        }

        // POST
        if (order === "post") {
            const res = await visitor(top.node, top.depth, top.parent);
            if (res.type === "stop") return res.result;
        }

        stack.pop();
    }

    return undefined;
}


// Real Usage Examples (🔥)

const found = traverseTree(
    root,
    (node) => (node.id === "target" ? Visit.stop(node) : Visit.continue()),
    { mode: "dfs", order: "pre" }
);

console.log(found);


// Example B — Find the shallowest match (BFS)

const shallow = traverseTree(
    root,
    (node) => (node.value === "Admin" ? Visit.stop(node) : Visit.continue()),
    { mode: "bfs" }
);

// Example C — Skip entire subtrees

traverseTree(root, (node) => {
    if (node.id === "huge-subtree") return Visit.skipChildren();
    console.log(node.id);
    return Visit.continue();
});

// Example D — Async validation traversal

await traverseTreeAsync(
    root,
    async (node) => {
        const isValid = await fakeDbCheck(node.id);
        if (!isValid) return Visit.stop({ badNode: node.id });
        return Visit.continue();
    },
    { mode: "dfs", order: "post" }
);
