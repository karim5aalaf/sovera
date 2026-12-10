import { json, FREE_DELIVERY_FROM, FEE_CAIRO_GIZA, FEE_OTHER, GIFT_FEE } from '../_lib/shop.js';

// GET /api/config — delivery rules shown in the storefront
export function onRequestGet() {
  return json({ freeFrom: FREE_DELIVERY_FROM, feeCairoGiza: FEE_CAIRO_GIZA, feeOther: FEE_OTHER, giftFee: GIFT_FEE, cardPayments: false });
}
