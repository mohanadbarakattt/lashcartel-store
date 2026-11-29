// Store sales summary for the owner admin. Only paid or dispatched orders count as sales;
// pending and failed checkouts were never paid, and refunded orders are reported separately.
export const SOLD_STATUSES = Object.freeze(['paid', 'dispatched']);

export function summarizeSales(orders = []) {
  const totals = { orders: 0, revenueCents: 0, shippingCents: 0, discountCents: 0, units: 0, refundedOrders: 0, refundedCents: 0 };
  const products = new Map();
  for (const order of orders) {
    if (order.status === 'refunded') { totals.refundedOrders += 1; totals.refundedCents += Number(order.total_cents) || 0; continue; }
    if (!SOLD_STATUSES.includes(order.status)) continue;
    totals.orders += 1;
    totals.revenueCents += Number(order.total_cents) || 0;
    totals.shippingCents += Number(order.shipping_cents) || 0;
    totals.discountCents += Number(order.discount_cents) || 0;
    for (const item of Array.isArray(order.items) ? order.items : []) {
      const quantity = Number(item.quantity) || 0;
      const row = products.get(item.name) || { name: item.name, quantity: 0, preorderQuantity: 0, salesCents: 0 };
      row.quantity += quantity;
      if (item.preorder) row.preorderQuantity += quantity;
      row.salesCents += Number(item.lineCents) || 0;
      products.set(item.name, row);
      totals.units += quantity;
    }
  }
  return { ...totals, products: [...products.values()].sort((a, b) => b.quantity - a.quantity || b.salesCents - a.salesCents) };
}
