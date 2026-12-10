import { json, bad } from '../../_lib/shop.js';
import { getSetting, setSetting, deleteSetting, telegram, orderMessage } from '../../_lib/alerts.js';

async function state(env) {
  const token = await getSetting(env, 'tg_token');
  const bot = await getSetting(env, 'tg_bot');
  const chats = JSON.parse((await getSetting(env, 'tg_chats')) || '[]');
  return { connected: !!token, bot, chats: chats.length };
}

// GET /api/admin/alerts — current Telegram setup
export async function onRequestGet({ env }) {
  return json(await state(env));
}

// POST /api/admin/alerts  { action: 'token' | 'find' | 'test' | 'disconnect', token? }
export async function onRequestPost({ request, env }) {
  const b = await request.json().catch(() => ({}));
  try {
    if (b.action === 'token') {
      const token = String(b.token || '').trim();
      if (!/^\d{5,}:[A-Za-z0-9_-]{20,}$/.test(token)) return bad('That doesn\'t look like a bot token. It should look like 123456789:AA…');
      const me = await telegram(token, 'getMe');
      await setSetting(env, 'tg_token', token);
      await setSetting(env, 'tg_bot', me.username);
      await setSetting(env, 'tg_chats', '[]');
      return json(await state(env));
    }

    const token = await getSetting(env, 'tg_token');
    if (b.action === 'disconnect') {
      await Promise.all(['tg_token', 'tg_bot', 'tg_chats'].map(k => deleteSetting(env, k)));
      return json(await state(env));
    }
    if (!token) return bad('Connect your bot first');

    if (b.action === 'find') {
      const updates = await telegram(token, 'getUpdates', { limit: 100 });
      const found = [...new Set(updates.map(u => (u.message || u.channel_post || {}).chat?.id).filter(Boolean))];
      if (!found.length) return bad('No messages found. Open your bot in Telegram, press Start or send it any message, then try again.');
      const chats = JSON.parse((await getSetting(env, 'tg_chats')) || '[]');
      const merged = [...new Set([...chats, ...found])].slice(0, 10);
      await setSetting(env, 'tg_chats', JSON.stringify(merged));
      return json({ ...(await state(env)), added: merged.length - chats.length });
    }

    if (b.action === 'test') {
      const chats = JSON.parse((await getSetting(env, 'tg_chats')) || '[]');
      if (!chats.length) return bad('No phone linked yet. Message your bot, then press "Link my Telegram".');
      const sample = {
        number: 'SV-TEST', name: 'Test customer', phone: '01012345678', governorate: 'Cairo', city: 'Zamalek',
        address: 'This is a test alert, not a real order', notes: '', shipping: 0, total: 6450,
        items: [{ name: 'Satin Wrap Dress', colour: 'burgundy', size: 'M', q: 1, price: 6450 }]
      };
      const text = orderMessage(sample, new URL('/admin/', request.url).toString());
      await Promise.all(chats.map(chat_id => telegram(token, 'sendMessage', { chat_id, text, parse_mode: 'HTML', disable_web_page_preview: true })));
      return json({ ok: true, sent: chats.length });
    }
    return bad('Unknown action');
  } catch (e) {
    return bad('Telegram says: ' + e.message, 502);
  }
}
