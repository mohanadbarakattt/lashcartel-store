import assert from 'node:assert/strict';
import { summarizeSales } from '../lib/sales.js';

const order = (status, total, items, extra = {}) => ({ status, total_cents: total, shipping_cents: 495, discount_cents: 0, items, ...extra });
const kit = (quantity, more = {}) => ({ name: 'DIY Cluster Lash Kit — Natural', quantity, lineCents: 4895 * quantity, ...more });
const result = summarizeSales([
  order('paid', 5390, [kit(1)]),
  order('dispatched', 14085, [kit(2), { name: 'Pretty Ambition', quantity: 1, lineCents: 5199, preorder: true }], { shipping_cents: 0, discount_cents: 904 }),
  order('pending', 2595, [{ name: 'Ultra Fine Precision Mascara', quantity: 1, lineCents: 2100 }]),
  order('failed', 5390, [kit(1)]),
  order('refunded', 5390, [kit(1)]),
]);
assert.equal(result.orders, 2);
assert.equal(result.revenueCents, 19475);
assert.equal(result.shippingCents, 495);
assert.equal(result.discountCents, 904);
assert.equal(result.units, 4);
assert.equal(result.refundedOrders, 1);
assert.equal(result.refundedCents, 5390);
assert.deepEqual(result.products, [
  { name: 'DIY Cluster Lash Kit — Natural', quantity: 3, preorderQuantity: 0, salesCents: 14685 },
  { name: 'Pretty Ambition', quantity: 1, preorderQuantity: 1, salesCents: 5199 },
]);
assert.equal(summarizeSales([]).revenueCents, 0);
console.log('Store sales summary passed.');
