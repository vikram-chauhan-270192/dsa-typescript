https://chatgpt.com/share/699578a5-efa8-800e-8ffb-0701b3433d29

# Quick Sort (TypeScript)

A focused, single-file TypeScript implementation of Quick Sort with practical optimizations: median-of-three pivot selection, insertion sort for small partitions, and an iterative stack to avoid recursion depth issues. The file also includes runnable usage examples for numbers, objects, and case-insensitive string sorting.

**Project Structure**
- `index.ts` — Complete quick sort implementation plus example usage.

**File: `index.ts`**
This file is self-contained and includes all types, helpers, and the exported `quickSort` function.

**What each part does**
- `type Comparator<T>` defines the comparison function signature used throughout the sort.
- `defaultComparator` provides a generic comparator for values that can be compared with `<` and `>` (numbers, strings, dates). It returns `-1`, `0`, or `1`.
- `swap` swaps two elements in-place inside an array.
- `insertionSortRange` is a small-range insertion sort used to finish tiny partitions efficiently. This improves real-world performance due to good cache behavior.
- `medianOfThree` selects a pivot index as the median of the left, middle, and right elements. This helps avoid consistently bad pivots on partially ordered input.
- `partition` is a Lomuto-style partition that moves the pivot to the right, then partitions values into `<= pivot` and `> pivot` buckets, finally placing the pivot between them.
- `quickSort` is the exported function. It sorts in-place, uses a manual stack (iterative quicksort), switches to insertion sort for small partitions, and returns the same array reference for convenience.
- Example usage at the bottom demonstrates sorting numbers, objects with a custom comparator, and strings case-insensitively.

**Algorithm Notes**
- In-place: the input array is mutated rather than copied.
- Iterative stack: avoids recursion overflow for large arrays.
- Median-of-three: reduces the chance of worst-case partitions on partially sorted data.
- Insertion sort threshold: partitions of size `<= 16` are sorted with insertion sort.

**Complexity**
- Average time: `O(n log n)`
- Worst-case time: `O(n^2)` (less likely due to median-of-three)
- Extra space: `O(log n)` for the stack in typical cases
- Stability: not stable (equal elements may be reordered)

**Usage**
The file already includes examples you can run in a TypeScript environment. If you have a TypeScript runner installed, you can execute the file directly; otherwise, compile to JavaScript and run with Node. The `quickSort` function accepts an optional comparator for custom types.
