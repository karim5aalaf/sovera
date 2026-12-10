import { json, bad } from '../_lib/shop.js';

// POST /api/wish  { id, on } — counts how many shoppers saved a piece (the wishlist itself stays on the shopper's device)
export async function onRequestPost({ request, env }) {
  const b = await request.json().catch(() => ({}));
  const id = Number(b.id);
  if (!Number.isInteger(id) || id < 1) return bad('id');
  await env.DB.prepare(b.on
    ? 'UPDATE products SET wish_count = wish_count + 1 WHERE id = ?'
    : 'UPDATE products SET wish_count = MAX(0, wish_count - 1) WHERE id = ?').bind(id).run();
  return json({ ok: true });
}
