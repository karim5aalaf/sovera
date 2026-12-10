import { json } from '../../_lib/shop.js';

// GET /api/admin/notify — everyone waiting for a size to come back
export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare(
    `SELECT n.*, p.name_en, p.name_ar, p.sold_out
     FROM notify_requests n LEFT JOIN products p ON p.id = n.product_id
     ORDER BY n.notified, n.product_id, n.size, n.created_at`
  ).all();
  return json({
    requests: results.map(r => {
      let soldOut = []; try { soldOut = JSON.parse(r.sold_out || '[]'); } catch {}
      return { ...r, sold_out: undefined, back_in_stock: r.name_en ? !soldOut.includes(r.size) : false };
    })
  });
}
