import { json, bad, parseProduct, PRODUCT_SELECT } from '../../_lib/shop.js';
import { validateProduct } from './products/_validate.js';

// GET /api/admin/products — all products, including hidden ones
export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare(`${PRODUCT_SELECT} ORDER BY p.sort, p.id`).all();
  return json({ products: results.map(parseProduct) });
}

// POST /api/admin/products — create
export async function onRequestPost({ request, env }) {
  const v = validateProduct(await request.json().catch(() => null));
  if (v.error) return bad(v.error);
  const p = v.product;
  const r = await env.DB.prepare(
    `INSERT INTO products (name_en,name_ar,desc_en,desc_ar,category,price,colours,sizes,tag,shape,active,sort,photo_urls,look_ids,sold_out)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(p.name_en, p.name_ar, p.desc_en, p.desc_ar, p.category, p.price, JSON.stringify(p.colours),
         JSON.stringify(p.sizes), p.tag, p.shape, p.active ? 1 : 0, p.sort, JSON.stringify(p.photo_urls),
         JSON.stringify(p.look_ids), JSON.stringify(p.sold_out)).run();
  return json({ id: r.meta.last_row_id }, 201);
}
