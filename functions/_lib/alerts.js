// New-order alerts sent to Telegram. Settings live in the "settings" table and are managed from /admin → Alerts.

export async function getSetting(env, key) {
  const row = await env.DB.prepare('SELECT value FROM settings WHERE key = ?').bind(key).first();
  return row ? row.value : null;
}
export async function setSetting(env, key, value) {
  await env.DB.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .bind(key, value).run();
}
export async function deleteSetting(env, key) {
  await env.DB.prepare('DELETE FROM settings WHERE key = ?').bind(key).run();
}

export async function telegram(token, method, body) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {})
  });
  const data = await res.json().catch(() => ({ ok: false, description: 'No response from Telegram' }));
  if (!data.ok) throw new Error(data.description || 'Telegram error');
  return data.result;
}

const h = s => String(s ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const egp = n => 'EGP ' + Number(n).toLocaleString('en-US');

export function orderMessage(o, adminUrl) {
  const lines = o.items.map(i => `• ${h(i.name)} — ${h(i.colour)}, ${h(i.size)} × ${i.q}  <i>${egp(i.price * i.q)}</i>`).join('\n');
  return [
    `🛍 <b>New order ${h(o.number)}</b>`,
    `<b>Collect: ${egp(o.total)}</b> (cash on delivery${o.shipping ? `, incl. ${egp(o.shipping)} delivery` : ', free delivery'})`,
    '',
    lines,
    '',
    `👤 ${h(o.name)}`,
    `📞 ${h(o.phone)}`,
    `📍 ${h(o.governorate)} · ${h(o.city)}`,
    `${h(o.address)}`,
    o.notes ? `📝 ${h(o.notes)}` : null,
    o.gift ? `\n🎁 <b>GIFT WRAP</b> (box + ribbon, no prices inside)${o.gift_message ? `\nCard: “${h(o.gift_message)}”` : '\nCard: (no message)'}` : null,
    '',
    `<a href="${h(adminUrl)}">Open admin</a>`
  ].filter(l => l !== null).join('\n');
}

// Never throws: an alert failure must not break the customer's order.
export async function notifyOrder(env, order, adminUrl) {
  try {
    const token = await getSetting(env, 'tg_token');
    const chats = JSON.parse((await getSetting(env, 'tg_chats')) || '[]');
    if (!token || !chats.length) return;
    const text = orderMessage(order, adminUrl);
    await Promise.allSettled(chats.map(chat_id =>
      telegram(token, 'sendMessage', { chat_id, text, parse_mode: 'HTML', disable_web_page_preview: true })
    ));
  } catch (e) {
    console.log('Order alert failed:', e && e.message);
  }
}
