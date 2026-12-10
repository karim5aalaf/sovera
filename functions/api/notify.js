import { json, bad, parseProduct, PRODUCT_SELECT } from '../_lib/shop.js';

// POST /api/notify  { product_id, size, contact, lang } — "Notify me when it's back"
export async function onRequestPost({ request, env }) {
  const b = await request.json().catch(() => ({}));
  const raw = String(b.contact || '').trim().slice(0, 160);
  const phone = raw.replace(/[\s-]/g, '');
  let contact;
  if (/^01[0125]\d{8}$/.test(phone)) contact = phone;
  else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) contact = raw.toLowerCase();
  else return bad('contact');

  const row = await env.DB.prepare(`${PRODUCT_SELECT} WHERE p.id = ? AND p.active = 1`).bind(Number(b.product_id)).first();
  if (!row) return bad('unavailable', 404);
  const p = parseProduct(row);
  const size = String(b.size || '');
  if (!p.sizes.includes(size)) return bad('size');

  await env.DB.prepare('INSERT OR IGNORE INTO notify_requests (product_id, size, contact, lang) VALUES (?, ?, ?, ?)')
    .bind(p.id, size, contact, b.lang === 'ar' ? 'ar' : 'en').run();
  return json({ ok: true });
}
