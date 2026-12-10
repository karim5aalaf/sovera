import { json, bad } from '../../../_lib/shop.js';
import { validateProduct } from './_validate.js';

// PUT /api/admin/products/:id — update
export async function onRequestPut({ request, env, params }) {
  const v = validateProduct(await request.json().catch(() => null));
  if (v.error) return bad(v.error);
  const p = v.product;
  const r = await env.DB.prepare(
    `UPDATE products SET name_en=?,name_ar=?,desc_en=?,desc_ar=?,category=?,price=?,colours=?,sizes=?,tag=?,shape=?,active=?,sort=?,photo_urls=?,look_ids=?,sold_out=? WHERE id=?`
  ).bind(p.name_en, p.name_ar, p.desc_en, p.desc_ar, p.category, p.price, JSON.stringify(p.colours),
         JSON.stringify(p.sizes), p.tag, p.shape, p.active ? 1 : 0, p.sort, JSON.stringify(p.photo_urls),
         JSON.stringify(p.look_ids), JSON.stringify(p.sold_out), Number(params.id)).run();
  if (!r.meta.changes) return bad('Product not found', 404);
  return json({ ok: true });
}

// DELETE /api/admin/products/:id — removes the product and its photos (past orders keep their copy)
export async function onRequestDelete({ env, params }) {
  const id = Number(params.id);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM product_images WHERE product_id = ?').bind(id),
    env.DB.prepare('DELETE FROM products WHERE id = ?').bind(id)
  ]);
  return json({ ok: true });
}
