import { json, bad } from '../_lib/shop.js';

// POST /api/subscribe  { email, lang } — newsletter sign-up
export async function onRequestPost({ request, env }) {
  const b = await request.json().catch(() => ({}));
  const email = String(b.email || '').trim().toLowerCase().slice(0, 160);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad('email');
  await env.DB.prepare('INSERT OR IGNORE INTO subscribers (email, lang) VALUES (?, ?)')
    .bind(email, b.lang === 'ar' ? 'ar' : 'en').run();
  return json({ ok: true });
}
