const userById = new Map<string, { id: string; name: string }>();

function getUser(id: string) {
    return userById.get(id); // O(1) average
}
