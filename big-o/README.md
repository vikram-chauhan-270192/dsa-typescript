https://chatgpt.com/share/699571b1-a9f8-800e-b0c0-29abcdbe2997

# Big-O Examples

This repository contains small, self-contained TypeScript and JavaScript snippets that illustrate common Big-O time and space complexity patterns. Each file focuses on a single concept so you can read them independently.

## How to use

These files are meant for reading and quick experimentation.

- TypeScript files can be compiled with `tsc` or run with a TS runtime of your choice.
- The lone JavaScript file can be run directly with `node`.

## File guide

### s-o-1.ts

Purpose: Demonstrates linear time and constant extra space by summing an array with a running total.

Complexity: Time O(n), extra space O(1).

Notes: The function iterates once through the input and accumulates into a single variable.

### o-1.ts

Purpose: Shows average constant-time lookup using a `Map` keyed by user id.

Complexity: Average time O(1) per lookup, extra space O(1) per call; overall map storage is O(n).

Notes: Hash-based lookups are average O(1) but can degrade in worst-case scenarios.

### o-1.js

Purpose: JavaScript version of the `Map` lookup example from `o-1.ts`.

Complexity: Average time O(1) per lookup, extra space O(1) per call; overall map storage is O(n).

Notes: This file is usable directly with Node.js without compilation.

### o-n.ts

Purpose: Linear search over a list of orders to find a matching id.

Complexity: Time O(n), extra space O(1).

Notes: The function returns early when it finds a match, but still has worst-case linear time.

### o-log-n.ts

Purpose: Iterative binary search over a sorted array of numbers.

Complexity: Time O(log n), extra space O(1).

Notes: The array must be sorted for binary search to work correctly.

### o-n-log-n.ts

Purpose: Demonstrates the typical time complexity of sorting.

Complexity: Time O(n log n) for average/typical comparison sorts; extra space depends on the engine implementation.

Notes: Uses numeric comparator to avoid lexicographic sort behavior.

### 0-n^2.ts

Purpose: Shows a quadratic duplicate check and a faster alternative using a `Set`.

Complexity: `hasDuplicate` is time O(n^2), extra space O(1). `hasDuplicateFast` is time O(n), extra space O(n).

Notes: This file contrasts the time-space tradeoff between nested loops and hash-based tracking.

### s-o-n.ts

Purpose: Demonstrates linear extra space by creating a new array with `map`.

Complexity: Time O(n), extra space O(n).

Notes: The output array is the same size as the input, so space grows with n.

### tsconfig.json

Purpose: TypeScript compiler configuration for the project.

Key settings:

- `module: "nodenext"` and `target: "ES2015"` to align with modern Node.js and ES2015 output.
- `strict: true` and related options for stronger type checking.
- `sourceMap`, `declaration`, and `declarationMap` enabled for debugging and type output.
- `lib: ["ES2015"]` and `types: ["node"]` for Node and ES2015 type definitions.

### package.json

Purpose: Node package metadata and dependency declarations.

Key points:

- `main` points to `o-1.js` as the default entry.
- `test` script is a placeholder that exits with an error.
- `@types/node` is included as a dev dependency for TypeScript type support.

### package-lock.json

Purpose: NPM lockfile that pins exact dependency versions for reproducible installs.

Key points:

- Locks `@types/node` and its transitive dependency `undici-types` to specific versions.
- Ensures consistent installs across environments.
