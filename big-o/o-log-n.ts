function binarySearch(arr: number[], target: number): number {
    let left = 0;
    let right = arr.length - 1;

    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        const value = arr[mid];

        if (value === target) return mid;
        // @ts-ignore
        if (value < target) left = mid + 1;
        else right = mid - 1;
    }

    return -1;
}
