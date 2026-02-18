https://chatgpt.com/share/699578a2-5070-800e-94dd-a64c35aa5214

# Basic Sorts (TypeScript)

## Overview
This project is a small, focused TypeScript module that explains and demonstrates three classic sorting algorithms (bubble, selection, and insertion) along with comparator utilities for flexible sorting. It emphasizes stability, comparator-driven design, and clear examples using numbers, strings, and objects.

## Files

`/Users/vikramchauhan/Documents/Learning Projects/DSA/typescript/11-basic-sorts/index.ts`
This is the entire implementation and demo in one file. It contains:

Comparator utilities (core abstraction)
The module defines a generic `Comparator<T>` type to standardize comparisons, and it provides helpers that make sorting composable and reusable.

- `Comparator<T>`: A function type `(a, b) => number` that returns `-1`, `0`, or `1` (or any negative/zero/positive). All sort functions accept this type so you can sort primitives or custom objects.
- `defaultComparator<T>`: A generic comparator that works out of the box for numbers and strings. It returns `0` for equality, `1` if `a > b`, and `-1` otherwise. This default is used when no custom comparator is provided.
- `byKey<T, K>`: A higher-order comparator that lets you sort objects by a specific key (e.g., `byKey("age")`). It takes an optional comparator for that key’s type, and returns a comparator for the full object.
- `reversed<T>`: A comparator transformer that reverses sort order by negating the result (useful for descending sorts).

Sorting algorithms (with stability and complexity notes)
All sorting functions take a `readonly` input array and return a new array, leaving the original input untouched.

- `bubbleSort<T>`: Implements an optimized, stable bubble sort. It uses a `swapped` flag to early-exit when the array is already sorted, reducing unnecessary passes. Stability is preserved by swapping only when the left item is strictly greater (`cmp > 0`).
- `selectionSort<T>`: Implements the classic selection sort. It always runs in `O(n²)` time and is not stable because it swaps the minimum element into place, which can reorder equal elements.
- `insertionSort<T>`: Implements a stable insertion sort. It shifts larger elements to the right until it finds the insertion point. It performs well on nearly sorted inputs compared to other `O(n²)` sorts.
- `binarySearchInsertIndex<T>`: A non-exported helper for binary insertion sort. It finds the insertion index using binary search and inserts after existing equals to preserve stability.
- `insertionSortBinary<T>`: A binary-search variant of insertion sort. It reduces comparisons by finding the insertion point with binary search, but still has `O(n²)` time due to the shifting step. Stability is preserved by inserting after equals.

Example usage and stability demo
The bottom of the file demonstrates usage across data types and highlights stability differences:

- Numbers: Sorts a numeric array with all three algorithms.
- Strings: Sorts words with insertion sort; demonstrates descending order via `reversed(defaultComparator)`.
- Objects: Sorts user objects by `age` using `byKey`, showing stable vs unstable outcomes.
- Stability demo: Shows that insertion sort keeps equivalent items in input order, while selection sort may reorder them.

`/Users/vikramchauhan/Documents/Learning Projects/DSA/typescript/11-basic-sorts/README.md`
This documentation file describes the project scope and provides a file-by-file breakdown so that readers can understand the purpose and structure of the codebase at a glance.

## Notes
- There is no build tooling in this folder. If you want to execute the examples, you can run the file with a TypeScript runtime (for example, `ts-node`) or compile it with `tsc` and run the resulting JavaScript with Node.js.
