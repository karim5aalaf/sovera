import { json, parseProduct, PRODUCT_SELECT } from '../_lib/shop.js';

// GET /api/products — everything the storefront needs
export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare(`${PRODUCT_SELECT} WHERE p.active = 1 ORDER BY p.sort, p.id`).all();
  return json({ products: results.map(parseProduct) }, 200, { 'cache-control': 'public, max-age=60' });
}
