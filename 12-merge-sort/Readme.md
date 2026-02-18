https://chatgpt.com/share/699578a4-0bc8-800e-9088-fde65ac73caf

# Merge Sort (TypeScript)

A compact, production-style merge sort implementation in TypeScript. It is stable, O(n log n), avoids repeated allocations by reusing a single buffer, and uses insertion sort for small ranges to improve real‑world performance.

## Project Structure

| File | Purpose |
| --- | --- |
| `index.ts` | Complete implementation of merge sort, supporting custom comparators, an insertion‑sort cutoff, and optional in‑place sorting; also contains runnable usage examples. |
| `Readme.md` | Documentation for the project, explaining the algorithm, APIs, and how each file is used. |

## How The Implementation Works

### Comparator Design
The `Comparator<T>` type defines a standard comparison signature. This keeps the algorithm generic and usable for numbers, strings, dates, or custom objects.

The `defaultCompare` function provides a fast comparator for primitive‑like values using `<` and `>` checks. If you pass objects, you should supply your own comparator to avoid incorrect ordering.

### Insertion Sort Optimization
`insertionSort` handles small array ranges. Merge sort has overhead (splitting, merging), and insertion sort tends to be faster for small inputs. The cutoff is configurable through `mergeSort` options.

### Stable Merge
`merge` combines two sorted ranges:

- Left range: `arr[left..mid)`
- Right range: `arr[mid..right)`

The function copies the left range into a `buffer` and then merges back into `arr`. It uses `<=` in the comparison so that ties prefer the left element, which makes the overall algorithm stable.

### Recursive Merge Sort
`mergeSort` orchestrates the process:

- Optionally copies the input array to avoid mutation.
- Allocates a single buffer once and reuses it for all merges.
- Recursively sorts left and right halves.
- Skips the merge step if the halves are already in order.

These choices keep the implementation fast and memory‑efficient while preserving stability.

## API: `mergeSort`

```ts
export function mergeSort<T>(
  input: readonly T[],
  compare: Comparator<T> = defaultCompare,
  options?: {
    copy?: boolean;
    insertionCutoff?: number;
  }
): T[]
```

### Options

- `copy` (default `true`): returns a new sorted array and leaves the input unchanged. Set `false` to sort in place.
- `insertionCutoff` (default `24`): threshold at or below which insertion sort is used.

## Usage Examples (From `index.ts`)

```ts
// Numbers
const nums = [5, 2, 9, 1, 5, 6];
const sorted = mergeSort(nums);
console.log(sorted); // [1,2,5,5,6,9]

// Strings
const names = ["vikram", "arjun", "zoya", "bob"];
console.log(mergeSort(names));

// Objects (custom comparator)
const users = [
  { id: 1, name: "Vikram", age: 25 },
  { id: 2, name: "Aman", age: 20 },
  { id: 3, name: "Zoya", age: 20 },
];

const byAgeThenName = mergeSort(users, (a, b) => {
  if (a.age !== b.age) return a.age - b.age;
  return a.name.localeCompare(b.name);
});

console.log(byAgeThenName);
```

## Complexity & Properties

- Time complexity: O(n log n) average and worst case.
- Space complexity: O(n) for the shared buffer.
- Stable: yes (equal elements preserve original order).
- Deterministic: yes (no randomness).

## Notes For Reuse

- If you want this as a library function without running examples, move the example section into a separate file or guard it behind a runtime check.
- For custom types, always provide a comparator to avoid unexpected ordering.
