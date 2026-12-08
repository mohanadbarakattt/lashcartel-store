import { db } from '../lib/db.js';
import { isAdmin } from '../lib/admin-auth.js';
import { summarizeSales } from '../lib/sales.js';
import { getStock } from '../lib/stock.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  if (!isAdmin(req)) return res.status(401).json({ error: 'Sign in required.' });
  try {
    const sql = db();
    const [stock, enquiries, orders, sold] = await Promise.all([
      // Every product gets a switch, even one with no saved stock record yet.
      getStock().then(map => Object.entries(map).map(([product_key, in_stock]) => ({ product_key, in_stock }))),
      sql`SELECT id, kind, name, business, email, phone, location, rental_period, intended_placement, message, email_status, created_at FROM enquiries ORDER BY created_at DESC LIMIT 100`,
      sql`SELECT id, order_number, customer_email, status, items, total_cents, tracking_number, created_at FROM orders ORDER BY created_at DESC LIMIT 100`,
      // Every order, not just the latest 100, so the sales totals stay complete.
      sql`SELECT status, items, total_cents, shipping_cents, discount_cents FROM orders WHERE status IN ('paid', 'dispatched', 'refunded')`,
    ]);
    res.setHeader('Cache-Control', 'private, no-store');
    return res.status(200).json({ stock, enquiries, orders, sales: summarizeSales(sold) });
  } catch (error) { console.error('Admin data failed:', error.message); return res.status(503).json({ error: 'Admin data unavailable.' }); }
}
