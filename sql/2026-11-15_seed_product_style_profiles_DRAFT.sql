-- Style Studio (Phase 1): DRAFT styling data for the watches in stock on
-- 2026-11-15. Run AFTER 2026-11-15_create_product_style_profiles.sql.
--
-- EVERY ROW IS INSERTED UNPUBLISHED (is_published = false), so nothing
-- reaches the public site from this script. Review each row (in the admin
-- product screen, or edit this file first), correct anything wrong, then
-- publish it.
--
-- Where each value came from:
--   * "stated"  — written in the product's own description (e.g. bracelet
--                 material, lug-to-lug, "gold-tone", salmon dial).
--   * "VERIFY"  — a best guess (usually case finish or bracelet type) that the
--                 description does not actually say. Check it against the
--                 watch / photos before publishing.
-- case_width_mm is left NULL on purpose: the storefront reads the product's
-- existing case_size ('36.3mm', ...) so the width isn't kept in two places.
-- Occasions and style tags are merchandising judgement, not facts.
--
-- Rows are matched to products by model_no, so a model that no longer exists
-- is skipped. Re-running is safe (ON CONFLICT DO NOTHING keeps any edits).

INSERT INTO product_style_profiles
  (product_id, case_finish, dial_color, strap_type, lug_to_lug_mm, lug_width_mm,
   occasion_tags, style_tags, is_published)
SELECT p.id, v.case_finish, v.dial_color, v.strap_type, v.lug_to_lug_mm, v.lug_width_mm,
       v.occasion_tags, v.style_tags, false
FROM (VALUES
  -- model_no, finish, dial, strap, lug_to_lug, lug_width, occasions, style tags
  ('A158WA-1DF',       'silver',   NULL::text,    'steel',        NULL::numeric, NULL::numeric, ARRAY['everyday','streetwear'],                    ARRAY['retro','digital','minimalist']),   -- finish/strap stated (steel bracelet)
  ('SNXS79J1',         'silver',   'charcoal',    'steel',        NULL, NULL, ARRAY['office','everyday','date_night'],             ARRAY['dress','classic']),               -- dial stated; VERIFY steel bracelet (not stated)
  ('LTP-V007D-9BUDF',  'silver',   'silver',      'steel',        NULL, NULL, ARRAY['formal','office','date_night','everyday'],    ARRAY['vintage','dainty','classic']),    -- stated
  ('A168WG-9WDF',      'gold',     NULL,          'steel',        NULL, NULL, ARRAY['everyday','streetwear','date_night'],         ARRAY['retro','digital','statement']),   -- gold-tone + matching bracelet stated
  ('F-91W-1',          'black',    NULL,          'resin_rubber', NULL, NULL, ARRAY['everyday','streetwear'],                      ARRAY['retro','digital','utilitarian']), -- resin case and strap stated; VERIFY black finish
  ('LTP-V006D-7BUDF',  'silver',   'white',       'steel',        NULL, NULL, ARRAY['everyday','office','date_night'],             ARRAY['classic','dainty']),              -- dial + steel bracelet stated; VERIFY silver finish
  ('LTP-1303DD-4AVDF', 'silver',   'salmon',      'steel',        NULL, NULL, ARRAY['everyday','office','date_night'],             ARRAY['dainty','classic']),              -- dial + steel bracelet stated; VERIFY silver finish
  ('SNXG47K1',         'silver',   NULL,          'steel',        NULL, NULL, ARRAY['formal','office','date_night'],               ARRAY['dress','classic']),               -- VERIFY finish and bracelet (gold markers; neither stated)
  ('LTP-V007SG-9BUDF', 'two_tone', 'gold',        'steel',        NULL, NULL, ARRAY['formal','office','date_night'],               ARRAY['vintage','dainty']),              -- two-tone bracelet + gold dial stated
  ('SBTR027',          'silver',   'ice blue',    'steel',        47,   NULL, ARRAY['office','everyday'],                          ARRAY['sporty','classic']),              -- lug-to-lug + dial stated; VERIFY steel bracelet and finish
  ('MTP-1183A-1A',     'silver',   'black',       'steel',        NULL, NULL, ARRAY['office','everyday'],                          ARRAY['classic','minimalist']),          -- dial + steel bracelet stated; VERIFY finish ("ion-plated")
  ('MDV-107D-1A1',     'silver',   'black',       'steel',        NULL, NULL, ARRAY['everyday','streetwear'],                      ARRAY['sporty','diver']),                -- dial + steel bracelet stated; VERIFY finish
  ('ORS-WZ0331EL',     'silver',   NULL,          'leather',      46,   20,   ARRAY['formal','office','date_night'],               ARRAY['dress','classic']),               -- calf leather, lug-to-lug, lug width stated; VERIFY finish + dial
  ('A168WA-1WDF',      'silver',   NULL,          'steel',        NULL, NULL, ARRAY['everyday','streetwear'],                      ARRAY['retro','digital'])                -- silver-tone + matching bracelet stated
) AS v(model_no, case_finish, dial_color, strap_type, lug_to_lug_mm, lug_width_mm, occasion_tags, style_tags)
JOIN products p ON p.model_no = v.model_no
ON CONFLICT (product_id) DO NOTHING;
