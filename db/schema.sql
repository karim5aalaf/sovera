-- Sovéra store database (Cloudflare D1 / SQLite)

CREATE TABLE IF NOT EXISTS products (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name_en     TEXT NOT NULL,
  name_ar     TEXT NOT NULL,
  desc_en     TEXT NOT NULL DEFAULT '',
  desc_ar     TEXT NOT NULL DEFAULT '',
  category    TEXT NOT NULL,                       -- dresses | tailoring | evening | tops | accessories
  price       INTEGER NOT NULL,                    -- EGP, whole pounds
  colours     TEXT NOT NULL DEFAULT '["burgundy"]',-- JSON array of colour keys
  sizes       TEXT NOT NULL DEFAULT '["XS","S","M","L","XL"]',
  tag         TEXT NOT NULL DEFAULT '',            -- '' | new | limited
  shape       TEXT NOT NULL DEFAULT 'wrap',        -- drawing used until photos are uploaded
  photo_urls  TEXT NOT NULL DEFAULT '[]',          -- JSON array of https photo links
  look_ids    TEXT NOT NULL DEFAULT '[]',          -- JSON array of product ids for "Complete the look"
  sold_out    TEXT NOT NULL DEFAULT '[]',          -- JSON array of sold-out sizes
  wish_count  INTEGER NOT NULL DEFAULT 0,          -- how many shoppers saved it to their wishlist
  active      INTEGER NOT NULL DEFAULT 1,
  sort        INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS product_images (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id  INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  mime        TEXT NOT NULL,
  data        TEXT NOT NULL,                       -- base64, resized in the admin before upload
  position    INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_images_product ON product_images(product_id, position);

CREATE TABLE IF NOT EXISTS orders (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  number      TEXT UNIQUE,
  status      TEXT NOT NULL DEFAULT 'new',         -- new | confirmed | shipped | delivered | cancelled
  name        TEXT NOT NULL,
  phone       TEXT NOT NULL,
  governorate TEXT NOT NULL,
  city        TEXT NOT NULL,
  address     TEXT NOT NULL,
  notes       TEXT NOT NULL DEFAULT '',
  payment     TEXT NOT NULL DEFAULT 'cod',
  lang        TEXT NOT NULL DEFAULT 'en',
  items       TEXT NOT NULL,                       -- JSON snapshot of what was ordered
  subtotal    INTEGER NOT NULL,
  shipping    INTEGER NOT NULL,
  total       INTEGER NOT NULL,
  gift        INTEGER NOT NULL DEFAULT 0,          -- 1 = gift wrapped
  gift_message TEXT NOT NULL DEFAULT '',           -- text for the handwritten card
  gift_fee    INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TEXT
);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status, created_at);

CREATE TABLE IF NOT EXISTS notify_requests (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id  INTEGER NOT NULL,
  size        TEXT NOT NULL,
  contact     TEXT NOT NULL,                       -- Egyptian mobile or email
  lang        TEXT NOT NULL DEFAULT 'en',
  notified    INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (product_id, size, contact)
);
CREATE INDEX IF NOT EXISTS idx_notify_open ON notify_requests(notified, product_id);

CREATE TABLE IF NOT EXISTS settings (
  key         TEXT PRIMARY KEY,                    -- tg_token | tg_bot | tg_chats
  value       TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS subscribers (
  email       TEXT PRIMARY KEY,
  lang        TEXT NOT NULL DEFAULT 'en',
  created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
