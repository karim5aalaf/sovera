import { json } from '../../_lib/shop.js';

// GET /api/admin/subscribers
export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare('SELECT email, lang, created_at FROM subscribers ORDER BY created_at DESC').all();
  return json({ subscribers: results });
}
