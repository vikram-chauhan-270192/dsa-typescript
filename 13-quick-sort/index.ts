type Comparator<T> = (a: T, b: T) => number;

const defaultComparator = <T>(a: T, b: T): number => {
    // Works for numbers, strings, dates, etc.
    if (a === b) return 0;
    return a < b ? -1 : 1;
};

const swap = <T>(arr: T[], i: number, j: number): void => {
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
};

/**
 * Insertion sort for small ranges (very fast due to cache friendliness)
 */
const insertionSortRange = <T>(
    arr: T[],
    left: number,
    right: number,
    cmp: Comparator<T>
): void => {
    for (let i = left + 1; i <= right; i++) {
        const current = arr[i];
        let j = i - 1;

        while (j >= left && cmp(arr[j], current) > 0) {
            arr[j + 1] = arr[j];
            j--;
        }

        arr[j + 1] = current;
    }
};

/**
 * Median-of-three pivot selection:
 * Picks pivot as median of arr[left], arr[mid], arr[right]
 */
const medianOfThree = <T>(
    arr: T[],
    left: number,
    right: number,
    cmp: Comparator<T>
): number => {
    const mid = left + ((right - left) >> 1);

    // Ensure arr[left] <= arr[mid] <= arr[right]
    if (cmp(arr[left], arr[mid]) > 0) swap(arr, left, mid);
    if (cmp(arr[left], arr[right]) > 0) swap(arr, left, right);
    if (cmp(arr[mid], arr[right]) > 0) swap(arr, mid, right);

    return mid;
};

/**
 * Lomuto partition variant optimized:
 * - We move pivot to right
 * - Partition so:
 *   [left..p-1] <= pivot
 *   [p] = pivot
 *   [p+1..right] > pivot
 */
const partition = <T>(
    arr: T[],
    left: number,
    right: number,
    cmp: Comparator<T>
): number => {
    const pivotIndex = medianOfThree(arr, left, right, cmp);
    const pivotValue = arr[pivotIndex];

    swap(arr, pivotIndex, right);

    let storeIndex = left;

    for (let i = left; i < right; i++) {
        if (cmp(arr[i], pivotValue) <= 0) {
            swap(arr, i, storeIndex);
            storeIndex++;
        }
    }

    swap(arr, storeIndex, right);
    return storeIndex;
};

/**
 * Advanced Quick Sort:
 * - In-place
 * - Tail recursion elimination
 * - Insertion sort for small partitions
 */
export const quickSort = <T>(
    arr: T[],
    comparator: Comparator<T> = defaultComparator
): T[] => {
    if (arr.length <= 1) return arr;

    const INSERTION_SORT_THRESHOLD = 16;

    let left = 0;
    let right = arr.length - 1;

    // Manual stack for iterative quicksort (avoids recursion stack overflow)
    const stack: Array<[number, number]> = [[left, right]];

    while (stack.length > 0) {
        const [l, r] = stack.pop()!;

        if (r - l <= INSERTION_SORT_THRESHOLD) {
            insertionSortRange(arr, l, r, comparator);
            continue;
        }

        const pivotPos = partition(arr, l, r, comparator);

        const leftSize = pivotPos - 1 - l;
        const rightSize = r - (pivotPos + 1);

        // Push larger partition first -> ensures stack stays O(log n)
        if (leftSize > rightSize) {
            if (l < pivotPos - 1) stack.push([l, pivotPos - 1]);
            if (pivotPos + 1 < r) stack.push([pivotPos + 1, r]);
        } else {
            if (pivotPos + 1 < r) stack.push([pivotPos + 1, r]);
            if (l < pivotPos - 1) stack.push([l, pivotPos - 1]);
        }
    }

    return arr;
};

// Usage Examples

// Sorting Numbers

const nums = [5, 2, 9, 1, 7, 3];
quickSort(nums);
console.log(nums); // [1,2,3,5,7,9]

// Sorting Objects

type User = { id: string; age: number };

const users: User[] = [
    { id: "a", age: 30 },
    { id: "b", age: 21 },
    { id: "c", age: 40 },
];

quickSort(users, (x, y) => x.age - y.age);
console.log(users);

// Sorting Strings Case-Insensitive

const words = ["Banana", "apple", "Cherry"];

quickSort(words, (a, b) =>
    a.toLowerCase().localeCompare(b.toLowerCase())
);

console.log(words); // ["apple","Banana","Cherry"]


