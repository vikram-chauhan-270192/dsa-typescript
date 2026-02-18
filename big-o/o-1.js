var userById = new Map();
function getUser(id) {
    return userById.get(id); // O(1) average
}
