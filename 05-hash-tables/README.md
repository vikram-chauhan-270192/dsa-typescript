https://chatgpt.com/share/69957893-8404-800e-b04f-364b26d9135f

# Hash Table (Separate Chaining) in TypeScript

A single-file, from-scratch hash table implementation focused on clarity and correctness. It supports generic key/value types, object-key identity hashing, custom hash and equality functions, automatic resizing, and full iterator support.

**Status**: Educational, self-contained implementation. The usage example is included at the bottom of `index.ts`.

## Project Layout

- `index.ts` - Full implementation of the hash table plus a usage example.

## File-by-File Explanation

### `index.ts`

This file contains everything: type definitions, hash utilities, the hash table class, and a small demo.

**High-level structure**

- Type aliases and internal types
- Hash utility functions
- Object identity hashing support
- Default hash and equality
- `HashTable` class
- Usage example

**Types and options**

- `PrimitiveKey` and `HashableKey` define which key types are supported. Keys can be primitives or objects.
- `Entry<K, V>` is the internal linked-list node used for separate chaining.
- `HashFn<K>` and `EqualsFn<K>` allow custom hash and equality logic.
- `HashTableOptions<K>` contains configuration such as initial capacity, load factor thresholds, and custom hash/equals.

**Helpers**

- `isPowerOfTwo` and `nextPowerOfTwo` normalize bucket array sizes to powers of two for fast indexing.
- `mix32` is a 32-bit mixing function to improve hash distribution.
- `fnv1a32` is a standard 32-bit string hash.

**Object identity hashing**

- `ObjectIdentityHasher` uses a `WeakMap` to assign stable numeric IDs to object keys.
- `objectHasher` is a single instance used by the default hash function.
- This mimics how real hash tables treat object references as identity-based keys.

**Default hashing and equality**

- `defaultHash` handles different key types:
  - Strings use FNV-1a and then mixing.
  - Numbers handle `NaN` and `-0` carefully and mix both integer and fractional parts.
  - Bigints are folded into 32 bits and mixed.
  - Booleans map to two fixed constants.
  - Symbols are hashed from their string representation.
  - Objects use the identity hasher.
- `defaultEquals` uses `Object.is` so that `NaN` equals `NaN` and `-0` differs from `0`.

**`HashTable` class**

- Stores buckets as an array of linked-list heads (`Entry<K, V> | null`).
- Maintains `_size`, `maxLoadFactor`, and `minLoadFactor` thresholds.
- Uses custom or default `hashFn` and `equalsFn`.

**Public API**

- `size`, `capacity`, `loadFactor` accessors.
- `clear()` empties the table without changing capacity.
- `has(key)` returns whether the key exists.
- `get(key)` returns the value or `undefined`.
- `set(key, value)` inserts or updates and returns `this`.
- `delete(key)` removes a key and returns a boolean for success.
- `getOrThrow(key, msg?)` returns value or throws if missing.
- `setIfAbsent(key, factory)` inserts only if missing and returns the stored value.
- `forEach(fn)` iterates in bucket order.
- `keys()`, `values()`, `entries()` and `[Symbol.iterator]()` provide iterator support.

**Internal mechanics**

- `getEntry` traverses a bucket chain, matching by hash and equality.
- `indexFor` maps a hash to a bucket index via bitmasking.
- `ensureGrow` and `ensureShrink` resize based on load factor thresholds.
- `resize` rehashes all entries into a new bucket array while preserving nodes.

**Algorithmic complexity**

- Average-case `get`, `set`, `delete` are O(1).
- Worst-case operations can degrade to O(n) when many keys collide.
- Resizing is O(n) but happens infrequently based on load factor thresholds.

**Usage example**

The bottom of the file demonstrates:

- Storing primitive and object keys.
- Identity-based object keys (different objects with same shape are different keys).
- Iterating the table with `for...of`.

## How to Run

This is a single TypeScript file. Use your preferred TypeScript toolchain to run it, for example by compiling with `tsc` or running with a TypeScript runtime if you already have one set up.

## Notes and Design Choices

- Buckets are sized as powers of two for fast index computation.
- Separate chaining is implemented via singly linked lists.
- The default hash function is designed to be stable and reasonably well-distributed across key types.
- Object keys are hashed by identity, which matches typical hash table semantics in languages like JavaScript.
