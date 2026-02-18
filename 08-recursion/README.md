https://chatgpt.com/share/6995789b-7c18-800e-991b-206d210fabad

# Recursion Deep Transform (TypeScript)

A small TypeScript example that demonstrates recursion by deeply walking a nested object/array structure, applying a transform function at every node, and returning a new immutable structure with the same shape.

**Quick Summary**
- Recursively visits every node in a nested structure (objects + arrays).
- Applies a user-provided transform function in **pre-order** (before visiting children).
- Preserves the original structure and types (via `DeepMap<T>`), returning a new object.
- Tracks the **path** to each node so transforms can be context-aware.

## File Guide

- `index.ts`
  The complete implementation and example usage of a recursive deep transformation utility.

- `README.md`
  Project overview and explanation of each file.

## `index.ts` — Detailed Explanation

### 1) Core Types

- `Primitive`
  A type alias that lists all primitive values (`string`, `number`, `boolean`, `bigint`, `symbol`, `null`, `undefined`). This is used to stop recursion once a primitive is reached.

- `DeepMap<T>`
  A recursive mapped type that preserves the structure of `T` while mapping every nested value to its transformed counterpart:
  - If `T` is a primitive, it stays as-is.
  - If `T` is an array, its element type is recursively mapped.
  - If `T` is an object, each property is recursively mapped.

- `DeepTransformFn`
  The signature for the transform function:
  - `value`: the current node’s value.
  - `path`: an array of keys or indices representing where this node is located in the original structure.

### 2) `deepTransform` Function

`deepTransform<T>(input: T, fn: DeepTransformFn): DeepMap<T>` is the main utility. It performs a **pre-order recursive traversal** (transform first, then descend) of any nested object/array.

Key behaviors:
- **Immutability**: Creates new arrays/objects instead of mutating the original.
- **Structure preservation**: Keeps the same shape as the input structure.
- **Path awareness**: Tracks a `path` array that identifies the location of each value.

#### Walkthrough of the Algorithm

- `walk(value, path)` is an inner recursive function.
- It **applies the transform** first: `const transformed = fn(value, path)`.
- If the transformed value is a primitive or `null`, recursion stops and that value is returned.
- If the transformed value is an array, it maps each element recursively, extending the path with the index.
- If the transformed value is an object, it recursively walks each property, extending the path with the key.

This allows the transform to:
- Replace values.
- Change types (e.g., string to `Date`).
- Decide what to do based on where the value lives in the structure.

### 3) Example Usage

The example demonstrates two common transformations:

1. **Mask sensitive fields** based on their key (`password`, `phone`).
2. **Convert ISO date strings** into actual `Date` objects.

Example input (from the file):
- `password` becomes `"********"`.
- `phone` becomes `"XXXXXXXXXX"`.
- `createdAt` and `lastLogin` are converted to `Date` objects.

The example ends by logging the transformed output.

### 4) Complexity

- **Time complexity**: O(n), where n is the number of nodes (values) visited.
- **Space complexity**: O(n), due to creating a new transformed structure and recursion stack usage.

## How To Run

This is a single TypeScript file. You can run it with any TypeScript runtime you already have installed:

```bash
# Option 1 (if ts-node is installed)
ts-node index.ts

# Option 2 (compile with tsc if installed)
tsc index.ts --target ES2020 --module commonjs
node index.js
```

If you don’t have a TypeScript runtime installed yet, you can install one using your preferred tooling (e.g., `npm`, `pnpm`, or `yarn`).

## Notes

- The transform function is **pre-order**, meaning children are processed after the current node.
- If your transform returns a primitive, recursion stops at that node (no further descent).
- Returning an object/array from the transform means it will continue to be traversed.
