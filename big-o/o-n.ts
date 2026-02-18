type Order = { id: string; total: number };

function findOrderById(orders: Order[], id: string): Order | undefined {
    for (const order of orders) {
        if (order.id === id) return order;
    }
    return undefined;
}
