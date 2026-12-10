import { json, bad, STATUSES } from '../../../_lib/shop.js';

// PATCH /api/admin/orders/:id  { status }
export async function onRequestPatch({ request, env, params }) {
  const { status } = await request.json().catch(() => ({}));
  if (!STATUSES.includes(status)) return bad('Unknown status');
  const r = await env.DB.prepare("UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .bind(status, Number(params.id)).run();
  if (!r.meta.changes) return bad('Order not found', 404);
  return json({ ok: true });
}
