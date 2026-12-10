import { json } from '../../_lib/shop.js';

// POST /api/admin/login — the middleware already checked the password
export const onRequestPost = () => json({ ok: true });
