import { CATEGORIES, COLOURS, TAGS, SHAPES } from '../../../_lib/shop.js';

const txt = (v, max) => String(v ?? '').trim().slice(0, max);

export function validateProduct(b) {
  if (!b || typeof b !== 'object') return { error: 'Invalid product' };
  const p = {
    name_en: txt(b.name_en, 120), name_ar: txt(b.name_ar, 120),
    desc_en: txt(b.desc_en, 2000), desc_ar: txt(b.desc_ar, 2000),
    category: b.category, price: Math.round(Number(b.price)),
    colours: Array.isArray(b.colours) ? b.colours.filter(c => COLOURS.includes(c)) : [],
    sizes: Array.isArray(b.sizes) ? b.sizes.map(s => txt(s, 20)).filter(Boolean).slice(0, 12) : [],
    tag: TAGS.includes(b.tag) ? b.tag : '',
    shape: SHAPES.includes(b.shape) ? b.shape : 'wrap',
    active: b.active !== false,
    sort: Math.round(Number(b.sort) || 0),
    photo_urls: Array.isArray(b.photo_urls)
      ? b.photo_urls.map(u => String(u).trim()).filter(u => /^https:\/\/[^\s"'<>]+$/.test(u) && u.length < 600).slice(0, 8)
      : []
  };
  p.look_ids = Array.isArray(b.look_ids) ? [...new Set(b.look_ids.map(Number).filter(n => Number.isInteger(n) && n > 0))].slice(0, 4) : [];
  p.sold_out = Array.isArray(b.sold_out) ? b.sold_out.filter(s => p.sizes.includes(s)) : [];
  if (!p.name_en || !p.name_ar) return { error: 'Both English and Arabic names are required' };
  if (!CATEGORIES.includes(p.category)) return { error: 'Choose a category' };
  if (!Number.isFinite(p.price) || p.price < 1 || p.price > 1000000) return { error: 'Enter a price in EGP' };
  if (!p.colours.length) return { error: 'Choose at least one colour' };
  if (!p.sizes.length) return { error: 'Choose at least one size' };
  return { product: p };
}
