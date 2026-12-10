// GET /api/img/:id — serves a product photo stored in the database
export async function onRequestGet({ env, params }) {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id < 1) return new Response('Not found', { status: 404 });
  const row = await env.DB.prepare('SELECT mime, data FROM product_images WHERE id = ?').bind(id).first();
  if (!row) return new Response('Not found', { status: 404 });
  const bin = Uint8Array.from(atob(row.data), c => c.charCodeAt(0));
  return new Response(bin, {
    headers: { 'content-type': row.mime, 'cache-control': 'public, max-age=31536000, immutable' }
  });
}
