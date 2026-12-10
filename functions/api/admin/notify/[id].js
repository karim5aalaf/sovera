import { json } from '../../../_lib/shop.js';

// PATCH /api/admin/notify/:id  { notified: true|false }
export async function onRequestPatch({ request, env, params }) {
  const b = await request.json().catch(() => ({}));
  await env.DB.prepare('UPDATE notify_requests SET notified = ? WHERE id = ?').bind(b.notified ? 1 : 0, Number(params.id)).run();
  return json({ ok: true });
}

// DELETE /api/admin/notify/:id
export async function onRequestDelete({ env, params }) {
  await env.DB.prepare('DELETE FROM notify_requests WHERE id = ?').bind(Number(params.id)).run();
  return json({ ok: true });
}
