-- Demo "Complete the look" pairings and a few sold-out sizes (to show "Notify me").
UPDATE products SET look_ids = '[10,9]' WHERE id = 1;  -- Satin Plunge Dress  → gloves + pumps
UPDATE products SET look_ids = '[4,9]'  WHERE id = 2;  -- Pinstripe Suit      → red shirt + pumps
UPDATE products SET look_ids = '[10,9]' WHERE id = 3;  -- Bordeaux Slit Gown  → gloves + pumps
UPDATE products SET look_ids = '[8,9]'  WHERE id = 4;  -- Red Satin Shirt     → trousers + pumps
UPDATE products SET look_ids = '[10,9]' WHERE id = 5;  -- Draped Satin Gown   → gloves + pumps
UPDATE products SET look_ids = '[4,9]'  WHERE id = 6;  -- Burgundy Power Suit → red shirt + pumps
UPDATE products SET look_ids = '[9,10]' WHERE id = 7;  -- Velvet Mini Dress   → pumps + gloves
UPDATE products SET look_ids = '[4,9]'  WHERE id = 8;  -- Wide-Leg Trousers   → red shirt + pumps
UPDATE products SET look_ids = '[1,10]' WHERE id = 9;  -- Bow Pumps           → plunge dress + gloves
UPDATE products SET look_ids = '[3,9]'  WHERE id = 10; -- Opera Gloves        → slit gown + pumps
UPDATE products SET sold_out = '["XS","S"]' WHERE id = 3;
UPDATE products SET sold_out = '["M"]'      WHERE id = 5;
UPDATE products SET sold_out = '["37"]'     WHERE id = 9;
