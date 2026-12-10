import { json, bad, parseProduct, PRODUCT_SELECT, GOVERNORATES, deliveryFee, GIFT_FEE } from '../_lib/shop.js';
import { notifyOrder } from '../_lib/alerts.js';

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);

// POST /api/orders — places a cash-on-delivery order
export async function onRequestPost({ request, env, waitUntil }) {
  let body;
  try { body = await request.json(); } catch { return bad('Invalid request'); }

  const c = body.customer || {};
  const name = clean(c.name, 80);
  const phone = clean(c.phone, 20).replace(/[\s-]/g, '');
  const gov = Number(c.gov);
  const city = clean(c.city, 80);
  const address = clean(c.address, 300);
  const notes = clean(c.notes, 300);
  const lang = body.lang === 'ar' ? 'ar' : 'en';
  const payment = 'cod'; // card payments are not switched on yet

  if (name.length < 2) return bad('name');
  if (!/^01[0125]\d{8}$/.test(phone)) return bad('phone');
  if (!Number.isInteger(gov) || gov < 0 || gov >= GOVERNORATES.length) return bad('gov');
  if (city.length < 2) return bad('city');
  if (address.length < 4) return bad('address');

  const items = Array.isArray(body.items) ? body.items.slice(0, 20) : [];
  if (!items.length) return bad('empty');

  // Look up real prices — never trust prices sent by the browser.
  const ids = [...new Set(items.map(i => Number(i.id)).filter(Number.isInteger))];
  if (!ids.length) return bad('empty');
  const { results } = await env.DB.prepare(
    `${PRODUCT_SELECT} WHERE p.active = 1 AND p.id IN (${ids.map(() => '?').join(',')})`
  ).bind(...ids).all();
  const byId = new Map(results.map(r => [r.id, parseProduct(r)]));

  const lines = [];
  for (const i of items) {
    const p = byId.get(Number(i.id));
    const q = Math.min(10, Math.max(1, Math.floor(Number(i.q) || 1)));
    if (!p) return bad('unavailable');
    const colour = p.colours.includes(i.c) ? i.c : p.colours[0];
    const size = p.sizes.includes(i.s) ? i.s : null;
    if (!size) return bad('size');
    if (p.sold_out.includes(size)) return bad('soldout');
    lines.push({ id: p.id, name: p.name_en, name_ar: p.name_ar, colour, size, q, price: p.price });
  }

  const subtotal = lines.reduce((a, l) => a + l.price * l.q, 0);
  const shipping = deliveryFee(gov, subtotal);
  const gift = body.gift && body.gift.on ? 1 : 0;
  const giftMessage = gift ? String(body.gift.message ?? '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, 200) : '';
  const giftFee = gift ? GIFT_FEE : 0;
  const total = subtotal + shipping + giftFee;

  const ins = await env.DB.prepare(
    `INSERT INTO orders (name, phone, governorate, city, address, notes, payment, lang, items, subtotal, shipping, total, gift, gift_message, gift_fee)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(name, phone, GOVERNORATES[gov], city, address, notes, payment, lang, JSON.stringify(lines), subtotal, shipping, total, gift, giftMessage, giftFee).run();

  const id = ins.meta.last_row_id;
  const number = 'SV-' + (10000 + id);
  await env.DB.prepare('UPDATE orders SET number = ? WHERE id = ?').bind(number, id).run();

  // Send the Telegram alert in the background, so the customer never waits for it.
  const adminUrl = new URL('/admin/', request.url).toString();
  waitUntil(notifyOrder(env, {
    number, name, phone, governorate: GOVERNORATES[gov], city, address, notes, items: lines, shipping, total,
    gift, gift_message: giftMessage, gift_fee: giftFee
  }, adminUrl));

  return json({ number, subtotal, shipping, gift_fee: giftFee, total }, 201);
}
