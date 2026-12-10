// Shared store rules. The server is the source of truth for prices and delivery fees.

export const FREE_DELIVERY_FROM = 3000;          // EGP
export const FEE_CAIRO_GIZA = 80;                // EGP
export const FEE_OTHER = 120;                    // EGP
export const GIFT_FEE = 150;                     // EGP — box, ribbon and handwritten card

export const CATEGORIES = ['dresses', 'tailoring', 'evening', 'tops', 'accessories'];
export const COLOURS = ['burgundy', 'black', 'ivory', 'red', 'grey'];
export const STATUSES = ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'];
export const TAGS = ['', 'new', 'limited'];
export const SHAPES = ['wrap', 'blazer', 'trousers', 'gown', 'blouse', 'column', 'gloves', 'belt'];

// Index matters: 0 = Cairo, 1 = Giza (the two cheaper delivery zones).
export const GOVERNORATES = [
  'Cairo', 'Giza', 'Alexandria', 'Qalyubia', 'Dakahlia', 'Sharkia', 'Gharbia', 'Menofia', 'Beheira',
  'Kafr El Sheikh', 'Damietta', 'Port Said', 'Ismailia', 'Suez', 'Fayoum', 'Beni Suef', 'Minya',
  'Assiut', 'Sohag', 'Qena', 'Luxor', 'Aswan', 'Red Sea', 'New Valley', 'Matrouh', 'North Sinai', 'South Sinai'
];

export const deliveryFee = (govIndex, subtotal) =>
  subtotal >= FREE_DELIVERY_FROM ? 0 : (govIndex === 0 || govIndex === 1 ? FEE_CAIRO_GIZA : FEE_OTHER);

export const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra }
  });

export const bad = (message, status = 400) => json({ error: message }, status);

export function parseProduct(row) {
  const images = row.image_ids ? String(row.image_ids).split(',').map(Number) : [];
  const urls = safeJson(row.photo_urls, []).filter(u => typeof u === 'string' && u.startsWith('https://'));
  return {
    id: row.id,
    name_en: row.name_en, name_ar: row.name_ar,
    desc_en: row.desc_en, desc_ar: row.desc_ar,
    category: row.category, price: row.price,
    colours: safeJson(row.colours, ['burgundy']),
    sizes: safeJson(row.sizes, ['XS', 'S', 'M', 'L', 'XL']),
    tag: row.tag, shape: row.shape, active: !!row.active, sort: row.sort,
    images: images,                                   // uploaded photo ids (admin uses these)
    photo_urls: urls,                                 // photo links
    photos: [...images.map(id => '/api/img/' + id), ...urls], // what the shop shows, uploaded first
    look_ids: safeJson(row.look_ids, []).map(Number).filter(Number.isInteger),
    sold_out: safeJson(row.sold_out, []),
    wish_count: row.wish_count || 0
  };
}

export function safeJson(text, fallback) {
  try { const v = JSON.parse(text); return v ?? fallback; } catch { return fallback; }
}

export const PRODUCT_SELECT = `
  SELECT p.*, (SELECT group_concat(id) FROM (SELECT id FROM product_images WHERE product_id = p.id ORDER BY position, id)) AS image_ids
  FROM products p`;
