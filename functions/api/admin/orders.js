import { json, safeJson, STATUSES } from '../../_lib/shop.js';

// GET /api/admin/orders?status=new — newest first
export async function onRequestGet({ request, env }) {
  const status = new URL(request.url).searchParams.get('status');
  const stmt = STATUSES.includes(status)
    ? env.DB.prepare('SELECT * FROM orders WHERE status = ? ORDER BY id DESC LIMIT 500').bind(status)
    : env.DB.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 500');
  const { results } = await stmt.all();
  const counts = await env.DB.prepare('SELECT status, COUNT(*) AS n FROM orders GROUP BY status').all();
  return json({
    orders: results.map(o => ({ ...o, items: safeJson(o.items, []) })),
    counts: Object.fromEntries(counts.results.map(r => [r.status, r.n]))
  });
}
