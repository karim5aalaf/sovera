-- Adds photo links (e.g. from Unsplash) to products, next to uploaded photos.
ALTER TABLE products ADD COLUMN photo_urls TEXT NOT NULL DEFAULT '[]';
