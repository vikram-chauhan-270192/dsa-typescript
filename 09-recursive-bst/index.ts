/* ============================================================
   Advanced Recursive Binary Search Tree (BST) in TypeScript
   - Generic
   - Recursive insert/search/delete
   - Custom comparator
   - Optional duplicate handling
   - Traversals + generators
   - Validation, range queries, height
   ============================================================ */

type Comparator<T> = (a: T, b: T) => number;

type DuplicatePolicy = "ignore" | "count" | "right";

interface BSTOptions<T> {
    comparator?: Comparator<T>;
    duplicates?: DuplicatePolicy;
}

/** Internal Node */
class BSTNode<T> {
    public left: BSTNode<T> | null = null;
    public right: BSTNode<T> | null = null;

    /**
     * If duplicates = "count", we store duplicates in the same node.
     * Otherwise, count is always 1.
     */
    public count: number = 1;

    constructor(public value: T) {}
}

/** Public BST */
export class RecursiveBST<T> implements Iterable<T> {
    private root: BSTNode<T> | null = null;

    private compare: Comparator<T>;
    private duplicates: DuplicatePolicy;

    private _size = 0; // counts elements including duplicates if "count"

    constructor(options: BSTOptions<T> = {}) {
        this.compare =
            options.comparator ??
            ((a: any, b: any) => (a < b ? -1 : a > b ? 1 : 0));

        this.duplicates = options.duplicates ?? "ignore";
    }

    /** Total element count (includes duplicates if duplicates="count") */
    public get size(): number {
        return this._size;
    }

    /** Whether tree is empty */
    public isEmpty(): boolean {
        return this.root === null;
    }

    /* ============================================================
       INSERT (Recursive)
       ============================================================ */

    public insert(value: T): this {
        this.root = this.insertRec(this.root, value);
        return this;
    }

    private insertRec(node: BSTNode<T> | null, value: T): BSTNode<T> {
        if (!node) {
            this._size += 1;
            return new BSTNode(value);
        }

        const cmp = this.compare(value, node.value);

        if (cmp === 0) {
            // duplicate
            if (this.duplicates === "ignore") {
                return node;
            }

            if (this.duplicates === "count") {
                node.count += 1;
                this._size += 1;
                return node;
            }

            // duplicates === "right"
            node.right = this.insertRec(node.right, value);
            return node;
        }

        if (cmp < 0) {
            node.left = this.insertRec(node.left, value);
        } else {
            node.right = this.insertRec(node.right, value);
        }

        return node;
    }

    /* ============================================================
       SEARCH (Recursive)
       ============================================================ */

    public contains(value: T): boolean {
        return this.findNodeRec(this.root, value) !== null;
    }

    public find(value: T): T | null {
        const node = this.findNodeRec(this.root, value);
        return node ? node.value : null;
    }

    private findNodeRec(node: BSTNode<T> | null, value: T): BSTNode<T> | null {
        if (!node) return null;

        const cmp = this.compare(value, node.value);

        if (cmp === 0) return node;
        if (cmp < 0) return this.findNodeRec(node.left, value);

        return this.findNodeRec(node.right, value);
    }

    /* ============================================================
       MIN / MAX
       ============================================================ */

    public min(): T | null {
        const n = this.minNode(this.root);
        return n ? n.value : null;
    }

    public max(): T | null {
        const n = this.maxNode(this.root);
        return n ? n.value : null;
    }

    private minNode(node: BSTNode<T> | null): BSTNode<T> | null {
        if (!node) return null;
        if (!node.left) return node;
        return this.minNode(node.left);
    }

    private maxNode(node: BSTNode<T> | null): BSTNode<T> | null {
        if (!node) return null;
        if (!node.right) return node;
        return this.maxNode(node.right);
    }

    /* ============================================================
       DELETE (Recursive)
       - Handles all cases:
         1) leaf
         2) one child
         3) two children (swap with successor)
       - Honors duplicates policy
       ============================================================ */

    public delete(value: T): boolean {
        const before = this._size;
        this.root = this.deleteRec(this.root, value);
        return this._size !== before;
    }

    private deleteRec(node: BSTNode<T> | null, value: T): BSTNode<T> | null {
        if (!node) return null;

        const cmp = this.compare(value, node.value);

        if (cmp < 0) {
            node.left = this.deleteRec(node.left, value);
            return node;
        }

        if (cmp > 0) {
            node.right = this.deleteRec(node.right, value);
            return node;
        }

        // cmp === 0 => found
        if (this.duplicates === "count" && node.count > 1) {
            node.count -= 1;
            this._size -= 1;
            return node;
        }

        // actual structural deletion
        this._size -= 1;

        // 1) no children
        if (!node.left && !node.right) return null;

        // 2) one child
        if (!node.left) return node.right;
        if (!node.right) return node.left;

        // 3) two children:
        // replace with inorder successor (min in right subtree)
        const successor = this.minNode(node.right)!;

        // copy successor value + count
        node.value = successor.value;
        node.count = successor.count;

        // Now delete successor node completely from right subtree.
        // IMPORTANT:
        // If successor had count > 1, we must delete the entire node,
        // because we already moved its count.
        successor.count = 1;

        node.right = this.deleteRec(node.right, node.value);

        return node;
    }

    /* ============================================================
       HEIGHT (Recursive)
       height of empty tree = -1
       height of leaf = 0
       ============================================================ */

    public height(): number {
        return this.heightRec(this.root);
    }

    private heightRec(node: BSTNode<T> | null): number {
        if (!node) return -1;
        return 1 + Math.max(this.heightRec(node.left), this.heightRec(node.right));
    }

    /* ============================================================
       VALIDATE BST PROPERTY (Recursive)
       ============================================================ */

    public isValidBST(): boolean {
        return this.validateRec(this.root, null, null);
    }

    private validateRec(
        node: BSTNode<T> | null,
        min: T | null,
        max: T | null
    ): boolean {
        if (!node) return true;

        if (min !== null && this.compare(node.value, min) <= 0) return false;
        if (max !== null && this.compare(node.value, max) >= 0) return false;

        return (
            this.validateRec(node.left, min, node.value) &&
            this.validateRec(node.right, node.value, max)
        );
    }

    /* ============================================================
       TRAVERSALS (Recursive)
       ============================================================ */

    public inOrder(): T[] {
        const result: T[] = [];
        this.inOrderRec(this.root, result);
        return result;
    }

    private inOrderRec(node: BSTNode<T> | null, out: T[]): void {
        if (!node) return;

        this.inOrderRec(node.left, out);

        // if duplicates=count, push multiple
        for (let i = 0; i < node.count; i++) out.push(node.value);

        this.inOrderRec(node.right, out);
    }

    public preOrder(): T[] {
        const result: T[] = [];
        this.preOrderRec(this.root, result);
        return result;
    }

    private preOrderRec(node: BSTNode<T> | null, out: T[]): void {
        if (!node) return;

        for (let i = 0; i < node.count; i++) out.push(node.value);

        this.preOrderRec(node.left, out);
        this.preOrderRec(node.right, out);
    }

    public postOrder(): T[] {
        const result: T[] = [];
        this.postOrderRec(this.root, result);
        return result;
    }

    private postOrderRec(node: BSTNode<T> | null, out: T[]): void {
        if (!node) return;

        this.postOrderRec(node.left, out);
        this.postOrderRec(node.right, out);

        for (let i = 0; i < node.count; i++) out.push(node.value);
    }

    /* ============================================================
       GENERATOR ITERATORS (in-order)
       ============================================================ */

    public *[Symbol.iterator](): Iterator<T> {
        yield* this.inOrderGen(this.root);
    }

    private *inOrderGen(node: BSTNode<T> | null): Generator<T> {
        if (!node) return;

        yield* this.inOrderGen(node.left);

        for (let i = 0; i < node.count; i++) yield node.value;

        yield* this.inOrderGen(node.right);
    }

    /* ============================================================
       RANGE QUERY (Recursive)
       - Returns all values in [low, high]
       ============================================================ */

    public range(low: T, high: T): T[] {
        const out: T[] = [];
        this.rangeRec(this.root, low, high, out);
        return out;
    }

    private rangeRec(
        node: BSTNode<T> | null,
        low: T,
        high: T,
        out: T[]
    ): void {
        if (!node) return;

        const cmpLow = this.compare(node.value, low);
        const cmpHigh = this.compare(node.value, high);

        // if node.value > low, left subtree might contain valid nodes
        if (cmpLow > 0) this.rangeRec(node.left, low, high, out);

        // if node.value in range
        if (cmpLow >= 0 && cmpHigh <= 0) {
            for (let i = 0; i < node.count; i++) out.push(node.value);
        }

        // if node.value < high, right subtree might contain valid nodes
        if (cmpHigh < 0) this.rangeRec(node.right, low, high, out);
    }

    /* ============================================================
       CLEAR
       ============================================================ */

    public clear(): void {
        this.root = null;
        this._size = 0;
    }

    /* ============================================================
       PRETTY PRINT (Debugging)
       ============================================================ */

    public toString(): string {
        if (!this.root) return "(empty)";

        const lines: string[] = [];
        this.prettyPrintRec(this.root, "", true, lines);
        return lines.join("\n");
    }

    private prettyPrintRec(
        node: BSTNode<T> | null,
        prefix: string,
        isTail: boolean,
        out: string[]
    ): void {
        if (!node) return;

        const label =
            this.duplicates === "count" && node.count > 1
                ? `${String(node.value)} (x${node.count})`
                : String(node.value);

        out.push(prefix + (isTail ? "└── " : "├── ") + label);

        const children = [node.left, node.right].filter(Boolean) as BSTNode<T>[];

        if (node.left || node.right) {
            if (node.left)
                this.prettyPrintRec(
                    node.left,
                    prefix + (isTail ? "    " : "│   "),
                    node.right === null,
                    out
                );

            if (node.right)
                this.prettyPrintRec(
                    node.right,
                    prefix + (isTail ? "    " : "│   "),
                    true,
                    out
                );
        }
    }
}

// Example Usage

import { RecursiveBST } from "./RecursiveBST";

const bst = new RecursiveBST<number>({
    duplicates: "count",
});

bst.insert(10).insert(5).insert(15).insert(7).insert(5).insert(5);

console.log("size:", bst.size); // 6
console.log("contains 7:", bst.contains(7)); // true
console.log("min:", bst.min()); // 5
console.log("max:", bst.max()); // 15

console.log("inOrder:", bst.inOrder()); // [5,5,5,7,10,15]
console.log("range 6..15:", bst.range(6, 15)); // [7,10,15]

bst.delete(5); // removes one 5 (because duplicates="count")
console.log(bst.inOrder()); // [5,5,7,10,15]

console.log(bst.toString());

// Bonus: Custom Comparator Example (Objects)

type User = { id: number; name: string };

const users = new RecursiveBST<User>({
    duplicates: "ignore",
    comparator: (a, b) => a.id - b.id,
});

users.insert({ id: 10, name: "A" });
users.insert({ id: 5, name: "B" });
users.insert({ id: 15, name: "C" });

console.log([...users].map(u => u.id)); // [5,10,15]
