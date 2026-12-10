import { bad } from '../../_lib/shop.js';

// Every /api/admin/* request must carry the admin password in the "x-admin-key" header.
async function sameSecret(a, b) {
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b))
  ]);
  const x = new Uint8Array(ha), y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

export async function onRequest({ request, env, next }) {
  const expected = (env.ADMIN_PASSWORD || '').trim(); // ignore stray spaces/line breaks from how the secret was saved
  if (!expected || expected.length < 10) return bad('Admin password is not set on the server', 503);
  const given = (request.headers.get('x-admin-key') || '').trim();
  if (!(await sameSecret(given, expected))) return bad('Wrong password', 401);
  return next();
}
