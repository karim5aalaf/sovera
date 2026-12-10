-- Complete the look, sold-out sizes, wishlist counts, and "Notify me" requests.
ALTER TABLE products ADD COLUMN look_ids TEXT NOT NULL DEFAULT '[]';   -- JSON array of product ids shown in "Complete the look"
ALTER TABLE products ADD COLUMN sold_out TEXT NOT NULL DEFAULT '[]';   -- JSON array of sizes that are sold out
ALTER TABLE products ADD COLUMN wish_count INTEGER NOT NULL DEFAULT 0; -- how many shoppers saved it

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
