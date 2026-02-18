/* ============================================================
   Advanced Binary Search Tree (BST) in TypeScript
   - Generic
   - Comparator-based
   - Duplicate strategy
   - Full delete support
   - Traversals + iterators
   ============================================================ */

type Comparator<T> = (a: T, b: T) => number;

type DuplicateStrategy = "reject" | "count" | "allow-right";

interface BSTOptions<T> {
    comparator?: Comparator<T>;
    duplicates?: DuplicateStrategy;
}

class BSTNode<T> {
    public left: BSTNode<T> | null = null;
    public right: BSTNode<T> | null = null;

    // For "count" duplicate strategy
    public count: number = 1;

    constructor(public value: T) {}
}

export class BinarySearchTree<T> implements Iterable<T> {
    private root: BSTNode<T> | null = null;
    private readonly compare: Comparator<T>;
    private readonly duplicates: DuplicateStrategy;

    constructor(options: BSTOptions<T> = {}) {
        this.compare = options.comparator ?? this.defaultComparator;
        this.duplicates = options.duplicates ?? "reject";
    }

    /* ===========================
       Public API
       =========================== */

    public isEmpty(): boolean {
        return this.root === null;
    }

    public clear(): void {
        this.root = null;
    }

    public insert(value: T): boolean {
        if (!this.root) {
            this.root = new BSTNode(value);
            return true;
        }

        let current = this.root;

        while (true) {
            const cmp = this.compare(value, current.value);

            if (cmp === 0) {
                // Duplicate handling
                if (this.duplicates === "reject") return false;

                if (this.duplicates === "count") {
                    current.count++;
                    return true;
                }

                // allow-right
                if (!current.right) {
                    current.right = new BSTNode(value);
                    return true;
                }
                current = current.right;
                continue;
            }

            if (cmp < 0) {
                if (!current.left) {
                    current.left = new BSTNode(value);
                    return true;
                }
                current = current.left;
            } else {
                if (!current.right) {
                    current.right = new BSTNode(value);
                    return true;
                }
                current = current.right;
            }
        }
    }

    public contains(value: T): boolean {
        return this.findNode(value) !== null;
    }

    public min(): T | null {
        const node = this.minNode(this.root);
        return node ? node.value : null;
    }

    public max(): T | null {
        const node = this.maxNode(this.root);
        return node ? node.value : null;
    }

    public height(): number {
        return this.nodeHeight(this.root);
    }

    /**
     * Delete a value.
     * Returns true if deletion happened.
     */
    public delete(value: T): boolean {
        const [newRoot, deleted] = this.deleteNode(this.root, value);
        this.root = newRoot;
        return deleted;
    }

    /**
     * Returns all values in sorted order (in-order traversal).
     */
    public toArray(): T[] {
        return [...this.inOrder()];
    }

    /**
     * Validate BST property (including comparator rules).
     */
    public isValidBST(): boolean {
        return this.validate(this.root, null, null);
    }

    /* ===========================
       Traversals (Generators)
       =========================== */

    public *inOrder(): Generator<T> {
        yield* this.inOrderNode(this.root);
    }

    public *preOrder(): Generator<T> {
        yield* this.preOrderNode(this.root);
    }

    public *postOrder(): Generator<T> {
        yield* this.postOrderNode(this.root);
    }

    public *levelOrder(): Generator<T> {
        if (!this.root) return;

        const queue: BSTNode<T>[] = [this.root];

        while (queue.length > 0) {
            const node = queue.shift()!;

            // duplicates as counts
            for (let i = 0; i < node.count; i++) yield node.value;

            if (node.left) queue.push(node.left);
            if (node.right) queue.push(node.right);
        }
    }

    /* ===========================
       Iteration support
       =========================== */

    public [Symbol.iterator](): Iterator<T> {
        return this.inOrder();
    }

    /* ===========================
       Range queries + bounds
       =========================== */

    /**
     * Returns the smallest value >= target
     */
    public lowerBound(target: T): T | null {
        let current = this.root;
        let candidate: BSTNode<T> | null = null;

        while (current) {
            const cmp = this.compare(target, current.value);

            if (cmp === 0) return current.value;

            if (cmp < 0) {
                candidate = current;
                current = current.left;
            } else {
                current = current.right;
            }
        }

        return candidate ? candidate.value : null;
    }

    /**
     * Returns the smallest value > target
     */
    public upperBound(target: T): T | null {
        let current = this.root;
        let candidate: BSTNode<T> | null = null;

        while (current) {
            const cmp = this.compare(target, current.value);

            if (cmp < 0) {
                candidate = current;
                current = current.left;
            } else {
                current = current.right;
            }
        }

        return candidate ? candidate.value : null;
    }

    /**
     * Returns all values within [low, high] inclusive
     */
    public range(low: T, high: T): T[] {
        const result: T[] = [];
        this.rangeCollect(this.root, low, high, result);
        return result;
    }

    /* ===========================
       Private helpers
       =========================== */

    private defaultComparator(a: any, b: any): number {
        if (a === b) return 0;
        return a < b ? -1 : 1;
    }

    private findNode(value: T): BSTNode<T> | null {
        let current = this.root;

        while (current) {
            const cmp = this.compare(value, current.value);

            if (cmp === 0) return current;
            current = cmp < 0 ? current.left : current.right;
        }

        return null;
    }

    private minNode(node: BSTNode<T> | null): BSTNode<T> | null {
        if (!node) return null;
        let current = node;
        while (current.left) current = current.left;
        return current;
    }

    private maxNode(node: BSTNode<T> | null): BSTNode<T> | null {
        if (!node) return null;
        let current = node;
        while (current.right) current = current.right;
        return current;
    }

    private nodeHeight(node: BSTNode<T> | null): number {
        if (!node) return -1; // height of empty tree
        return 1 + Math.max(this.nodeHeight(node.left), this.nodeHeight(node.right));
    }

    private *inOrderNode(node: BSTNode<T> | null): Generator<T> {
        if (!node) return;

        yield* this.inOrderNode(node.left);

        for (let i = 0; i < node.count; i++) yield node.value;

        yield* this.inOrderNode(node.right);
    }

    private *preOrderNode(node: BSTNode<T> | null): Generator<T> {
        if (!node) return;

        for (let i = 0; i < node.count; i++) yield node.value;

        yield* this.preOrderNode(node.left);
        yield* this.preOrderNode(node.right);
    }

    private *postOrderNode(node: BSTNode<T> | null): Generator<T> {
        if (!node) return;

        yield* this.postOrderNode(node.left);
        yield* this.postOrderNode(node.right);

        for (let i = 0; i < node.count; i++) yield node.value;
    }

    private validate(
        node: BSTNode<T> | null,
        min: T | null,
        max: T | null
    ): boolean {
        if (!node) return true;

        if (min !== null && this.compare(node.value, min) <= 0) return false;
        if (max !== null && this.compare(node.value, max) >= 0) return false;

        return (
            this.validate(node.left, min, node.value) &&
            this.validate(node.right, node.value, max)
        );
    }

    /**
     * Core deletion logic (recursive).
     * Returns: [newSubtreeRoot, deleted?]
     */
    private deleteNode(
        node: BSTNode<T> | null,
        value: T
    ): [BSTNode<T> | null, boolean] {
        if (!node) return [null, false];

        const cmp = this.compare(value, node.value);

        if (cmp < 0) {
            const [newLeft, deleted] = this.deleteNode(node.left, value);
            node.left = newLeft;
            return [node, deleted];
        }

        if (cmp > 0) {
            const [newRight, deleted] = this.deleteNode(node.right, value);
            node.right = newRight;
            return [node, deleted];
        }

        // Found node
        if (this.duplicates === "count" && node.count > 1) {
            node.count--;
            return [node, true];
        }

        // Case 1: no children
        if (!node.left && !node.right) {
            return [null, true];
        }

        // Case 2: one child
        if (!node.left) return [node.right, true];
        if (!node.right) return [node.left, true];

        // Case 3: two children
        // Replace with inorder successor (min of right subtree)
        const successor = this.minNode(node.right)!;

        node.value = successor.value;
        node.count = successor.count;

        // Delete successor node completely (not just decrement)
        successor.count = 1;

        const [newRight] = this.deleteNode(node.right, successor.value);
        node.right = newRight;

        return [node, true];
    }

    private rangeCollect(
        node: BSTNode<T> | null,
        low: T,
        high: T,
        out: T[]
    ): void {
        if (!node) return;

        const cmpLow = this.compare(node.value, low);
        const cmpHigh = this.compare(node.value, high);

        // If node.value > low, left subtree might contain values in range
        if (cmpLow > 0) this.rangeCollect(node.left, low, high, out);

        // If node.value in [low, high], collect it
        if (cmpLow >= 0 && cmpHigh <= 0) {
            for (let i = 0; i < node.count; i++) out.push(node.value);
        }

        // If node.value < high, right subtree might contain values in range
        if (cmpHigh < 0) this.rangeCollect(node.right, low, high, out);
    }
}

// Usage Examples

// Basic number BST

const bst = new BinarySearchTree<number>();

bst.insert(10);
bst.insert(5);
bst.insert(15);
bst.insert(12);
bst.insert(18);

console.log([...bst]); // in-order: [5, 10, 12, 15, 18]
console.log(bst.contains(12)); // true
console.log(bst.min()); // 5
console.log(bst.max()); // 18

bst.delete(15);
console.log([...bst]); // [5, 10, 12, 18]

// Allow duplicates (count mode)

const bst = new BinarySearchTree<number>({
    duplicates: "count",
});

bst.insert(10);
bst.insert(10);
bst.insert(10);

console.log([...bst]); // [10, 10, 10]

bst.delete(10);
console.log([...bst]); // [10, 10]

// Objects BST with custom comparator

type User = { id: number; name: string };

const users = new BinarySearchTree<User>({
    comparator: (a, b) => a.id - b.id,
    duplicates: "reject",
});

users.insert({ id: 10, name: "Vikram" });
users.insert({ id: 3, name: "Aman" });
users.insert({ id: 20, name: "Neha" });

console.log(users.lowerBound({ id: 4, name: "" })); // { id: 10, ... }

