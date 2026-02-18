type Primitive = string | number | boolean | bigint | symbol | null | undefined;

type DeepMap<T> =
    T extends Primitive
        ? T
        : T extends Array<infer U>
            ? Array<DeepMap<U>>
            : T extends object
                ? { [K in keyof T]: DeepMap<T[K]> }
                : T;

type DeepTransformFn = (value: unknown, path: readonly (string | number)[]) => unknown;

/**
 * Deeply transforms any nested object/array structure using recursion.
 * - Immutable
 * - Preserves structure
 * - Tracks path
 * - Supports custom transforms
 */
export function deepTransform<T>(input: T, fn: DeepTransformFn): DeepMap<T> {
    function walk(value: unknown, path: (string | number)[]): unknown {
        // Apply transform FIRST (pre-order recursion)
        const transformed = fn(value, path);

        // If transform changed it into a primitive, return directly
        if (transformed === null || typeof transformed !== "object") {
            return transformed;
        }

        // Handle arrays
        if (Array.isArray(transformed)) {
            return transformed.map((item, index) => walk(item, [...path, index]));
        }

        // Handle objects
        const obj = transformed as Record<string, unknown>;
        const result: Record<string, unknown> = {};

        for (const key of Object.keys(obj)) {
            result[key] = walk(obj[key], [...path, key]);
        }

        return result;
    }

    return walk(input, []) as DeepMap<T>;
}

// Example: Mask Sensitive Fields + Convert ISO Dates

const input = {
    id: "u1",
    email: "vikram@gmail.com",
    password: "supersecret",
    createdAt: "2026-02-18T12:00:00.000Z",
    profile: {
        phone: "9999999999",
        lastLogin: "2026-02-17T09:15:00.000Z",
    },
    roles: ["admin", "editor"],
};

const output = deepTransform(input, (value, path) => {
    const key = path[path.length - 1];

    // Mask secrets
    if (key === "password") return "********";
    if (key === "phone") return "XXXXXXXXXX";

    // Convert ISO date strings into Date objects
    if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
        return new Date(value);
    }

    return value;
});

console.log(output);
