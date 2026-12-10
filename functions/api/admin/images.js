import { json, bad } from '../../_lib/shop.js';

const MAX_B64 = 1_800_000; // keeps each photo under the database's 2 MB row limit

// POST /api/admin/images  { product_id, mime, data (base64) }
export async function onRequestPost({ request, env }) {
  const b = await request.json().catch(() => null);
  if (!b) return bad('Invalid upload');
  const pid = Number(b.product_id);
  if (!['image/jpeg', 'image/webp', 'image/png'].includes(b.mime)) return bad('Use a JPG, PNG or WebP photo');
  if (typeof b.data !== 'string' || !/^[A-Za-z0-9+/=]+$/.test(b.data)) return bad('Invalid photo data');
  if (b.data.length > MAX_B64) return bad('Photo is too large');
  const exists = await env.DB.prepare('SELECT id FROM products WHERE id = ?').bind(pid).first();
  if (!exists) return bad('Product not found', 404);
  const pos = await env.DB.prepare('SELECT COALESCE(MAX(position), -1) + 1 AS p FROM product_images WHERE product_id = ?').bind(pid).first();
  const r = await env.DB.prepare('INSERT INTO product_images (product_id, mime, data, position) VALUES (?,?,?,?)')
    .bind(pid, b.mime, b.data, pos.p).run();
  return json({ id: r.meta.last_row_id }, 201);
}
