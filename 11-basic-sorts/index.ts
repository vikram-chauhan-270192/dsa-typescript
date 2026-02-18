// Comparator Utilities (Core)

export type Comparator<T> = (a: T, b: T) => number;

export const defaultComparator = <T>(a: T, b: T): number => {
    // Works for number/string out of the box
    if (a === b) return 0;
    return a > (b as any) ? 1 : -1;
};

export const byKey =
    <T, K extends keyof T>(key: K, cmp: Comparator<T[K]> = defaultComparator) =>
        (a: T, b: T) =>
            cmp(a[key], b[key]);

export const reversed =
    <T>(cmp: Comparator<T>) =>
        (a: T, b: T) =>
            -cmp(a, b);


// Bubble Sort (Optimized + Stable)

export function bubbleSort<T>(
    input: readonly T[],
    cmp: Comparator<T> = defaultComparator
): T[] {
    const arr = [...input];

    for (let end = arr.length - 1; end > 0; end--) {
        let swapped = false;

        for (let i = 0; i < end; i++) {
            // IMPORTANT: stable bubble sort swaps only if strictly greater
            if (cmp(arr[i], arr[i + 1]) > 0) {
                [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
                swapped = true;
            }
        }

        // If nothing swapped, array is already sorted
        if (!swapped) break;
    }

    return arr;
}

// Selection Sort (Unstable, Always O(n²))

export function selectionSort<T>(
    input: readonly T[],
    cmp: Comparator<T> = defaultComparator
): T[] {
    const arr = [...input];

    for (let start = 0; start < arr.length - 1; start++) {
        let minIndex = start;

        for (let i = start + 1; i < arr.length; i++) {
            if (cmp(arr[i], arr[minIndex]) < 0) {
                minIndex = i;
            }
        }

        // Swap min into place
        if (minIndex !== start) {
            [arr[start], arr[minIndex]] = [arr[minIndex], arr[start]];
        }
    }

    return arr;
}

// Insertion Sort (Optimized + Stable + Great for Nearly Sorted)

export function insertionSort<T>(
    input: readonly T[],
    cmp: Comparator<T> = defaultComparator
): T[] {
    const arr = [...input];

    for (let i = 1; i < arr.length; i++) {
        const current = arr[i];

        let j = i - 1;

        // Shift larger elements right
        while (j >= 0 && cmp(arr[j], current) > 0) {
            arr[j + 1] = arr[j];
            j--;
        }

        arr[j + 1] = current;
    }

    return arr;
}

// Insertion Sort (Binary Search Variant)

function binarySearchInsertIndex<T>(
    arr: T[],
    value: T,
    endExclusive: number,
    cmp: Comparator<T>
): number {
    let lo = 0;
    let hi = endExclusive;

    while (lo < hi) {
        const mid = (lo + hi) >>> 1;

        // stable: if equal, insert AFTER existing equals
        if (cmp(arr[mid], value) <= 0) lo = mid + 1;
        else hi = mid;
    }

    return lo;
}

export function insertionSortBinary<T>(
    input: readonly T[],
    cmp: Comparator<T> = defaultComparator
): T[] {
    const arr = [...input];

    for (let i = 1; i < arr.length; i++) {
        const current = arr[i];
        const insertAt = binarySearchInsertIndex(arr, current, i, cmp);

        // Shift right
        for (let j = i; j > insertAt; j--) {
            arr[j] = arr[j - 1];
        }

        arr[insertAt] = current;
    }

    return arr;
}


// Example Usage (Numbers, Strings, Objects)

//Numbers

const nums = [5, 2, 9, 1, 5, 6];

console.log(bubbleSort(nums));
console.log(selectionSort(nums));
console.log(insertionSort(nums));

// Strings

const words = ["banana", "apple", "grape", "orange"];

console.log(insertionSort(words));
console.log(bubbleSort(words, reversed(defaultComparator)));

// Objects (Sort by Key)

type User = {
    id: number;
    name: string;
    age: number;
};

const users: User[] = [
    { id: 1, name: "Vikram", age: 25 },
    { id: 2, name: "Aman", age: 25 },
    { id: 3, name: "Zara", age: 19 },
];

console.log(insertionSort(users, byKey("age"))); // stable, keeps Vikram before Aman
console.log(selectionSort(users, byKey("age"))); // may reorder equals

// Stability Demo (Real World)

const stableCheck = [
    { name: "A", score: 10 },
    { name: "B", score: 10 },
    { name: "C", score: 9 },
];

// Stable keeps A before B
console.log(insertionSort(stableCheck, byKey("score")));

// Selection sort may swap A and B (unstable)
console.log(selectionSort(stableCheck, byKey("score")));



