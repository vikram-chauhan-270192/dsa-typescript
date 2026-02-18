type Comparator<T> = (a: T, b: T) => number;

/**
 * Default comparator (works for numbers, strings, dates, etc.)
 * For objects, pass your own comparator.
 */
function defaultCompare<T>(a: T, b: T): number {
    // Using < and > keeps it fast for primitives
    if (a < b) return -1;
    if (a > b) return 1;
    return 0;
}

/**
 * Insertion sort for small ranges (faster than merge sort overhead).
 * Stable.
 */
function insertionSort<T>(
    arr: T[],
    start: number,
    end: number,
    compare: Comparator<T>
) {
    for (let i = start + 1; i < end; i++) {
        const current = arr[i];
        let j = i - 1;

        while (j >= start && compare(arr[j], current) > 0) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = current;
    }
}

/**
 * Merges two sorted ranges:
 * arr[left..mid) and arr[mid..right) into arr[left..right)
 * Uses `buffer` as temporary storage.
 *
 * Stable merge: if equal, left side wins.
 */
function merge<T>(
    arr: T[],
    buffer: T[],
    left: number,
    mid: number,
    right: number,
    compare: Comparator<T>
) {
    // Copy left half into buffer
    for (let i = left; i < mid; i++) {
        buffer[i] = arr[i];
    }

    let i = left; // pointer in buffer (left half)
    let j = mid;  // pointer in arr (right half)
    let k = left; // write pointer in arr

    while (i < mid && j < right) {
        // Stable: <= means left wins ties
        if (compare(buffer[i], arr[j]) <= 0) {
            arr[k++] = buffer[i++];
        } else {
            arr[k++] = arr[j++];
        }
    }

    // Copy any remaining from left half
    while (i < mid) {
        arr[k++] = buffer[i++];
    }

    // Right half remaining is already in correct place
}

/**
 * Advanced Merge Sort:
 * - Stable
 * - O(n log n)
 * - Uses one buffer array for minimal allocations
 * - Optional insertion sort cutoff for speed
 */
export function mergeSort<T>(
    input: readonly T[],
    compare: Comparator<T> = defaultCompare,
    options?: {
        /**
         * If true, returns a new sorted array (does not mutate input).
         * Default: true
         */
        copy?: boolean;

        /**
         * Insertion sort cutoff.
         * Default: 24 (good real-world value)
         */
        insertionCutoff?: number;
    }
): T[] {
    const copy = options?.copy ?? true;
    const insertionCutoff = options?.insertionCutoff ?? 24;

    // Decide whether to mutate or copy
    const arr = copy ? [...input] : (input as T[]);

    if (arr.length <= 1) return arr;

    const buffer = new Array<T>(arr.length);

    function sortRange(left: number, right: number) {
        const size = right - left;

        // Small-array optimization
        if (size <= insertionCutoff) {
            insertionSort(arr, left, right, compare);
            return;
        }

        const mid = left + ((right - left) >> 1);

        sortRange(left, mid);
        sortRange(mid, right);

        // If already sorted, skip merge
        if (compare(arr[mid - 1], arr[mid]) <= 0) return;

        merge(arr, buffer, left, mid, right, compare);
    }

    sortRange(0, arr.length);
    return arr;
}

// Usage Examples

// Numbers

const nums = [5, 2, 9, 1, 5, 6];
const sorted = mergeSort(nums);

console.log(sorted); // [1,2,5,5,6,9]

// Strings

const names = ["vikram", "arjun", "zoya", "bob"];
console.log(mergeSort(names));

// Objects (Custom Comparator)

type User = { id: number; name: string; age: number };

const users: User[] = [
    { id: 1, name: "Vikram", age: 25 },
    { id: 2, name: "Aman", age: 20 },
    { id: 3, name: "Zoya", age: 20 },
];

const byAgeThenName = mergeSort(users, (a, b) => {
    if (a.age !== b.age) return a.age - b.age;
    return a.name.localeCompare(b.name);
});

console.log(byAgeThenName);


