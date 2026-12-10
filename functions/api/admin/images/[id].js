import { json } from '../../../_lib/shop.js';

// DELETE /api/admin/images/:id
export async function onRequestDelete({ env, params }) {
  await env.DB.prepare('DELETE FROM product_images WHERE id = ?').bind(Number(params.id)).run();
  return json({ ok: true });
}

// PATCH /api/admin/images/:id  { first: true } — make this the main photo
export async function onRequestPatch({ env, params }) {
  const img = await env.DB.prepare('SELECT product_id FROM product_images WHERE id = ?').bind(Number(params.id)).first();
  if (!img) return json({ ok: true });
  await env.DB.batch([
    env.DB.prepare('UPDATE product_images SET position = position + 1 WHERE product_id = ?').bind(img.product_id),
    env.DB.prepare('UPDATE product_images SET position = 0 WHERE id = ?').bind(Number(params.id))
  ]);
  return json({ ok: true });
}
