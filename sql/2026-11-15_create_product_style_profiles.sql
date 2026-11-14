-- Style Studio (Phase 1): per-product styling metadata.
-- Run this in the Supabase SQL editor against the project's Postgres
-- database. This repo has no local schema/migrations tracking, so this file
-- is the manual record of the change (same convention as the other files in
-- this folder). Purely additive: one new table, nothing existing is altered.
--
-- One optional row per product. products.id is BIGINT in this project (not
-- UUID), so product_id matches that. A product with no row simply doesn't
-- take part in Style Studio recommendations.
--
-- Nothing here is shown publicly until is_published = true. The backend only
-- allows publishing a row that has at least a finish, a strap type and one
-- occasion tag (see src/utils/styleVocab.js).
--
-- case_width_mm is optional: when NULL the storefront falls back to the
-- product's existing case_size text (e.g. '36.3mm'), so the width isn't
-- maintained in two places unless it genuinely needs overriding.

CREATE TABLE IF NOT EXISTS product_style_profiles (
  product_id      BIGINT PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
  case_finish     TEXT CHECK (case_finish IN ('silver','gold','rose_gold','two_tone','black','other')),
  dial_color      TEXT,
  strap_type      TEXT CHECK (strap_type IN ('steel','leather','resin_rubber','mesh','fabric','other')),
  case_width_mm   NUMERIC(5,2) CHECK (case_width_mm > 0),
  lug_to_lug_mm   NUMERIC(5,2) CHECK (lug_to_lug_mm > 0),
  lug_width_mm    NUMERIC(5,2) CHECK (lug_width_mm > 0),
  occasion_tags   TEXT[] NOT NULL DEFAULT '{}',
  style_tags      TEXT[] NOT NULL DEFAULT '{}',
  contrast_tags   TEXT[] NOT NULL DEFAULT '{}',
  is_published    BOOLEAN NOT NULL DEFAULT false,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Same posture as every other table here: RLS on, no policies. The backend
-- uses the service_role key (bypasses RLS) and is the only thing that reads
-- or writes this table; anonymous Supabase access stays blocked.
ALTER TABLE product_style_profiles ENABLE ROW LEVEL SECURITY;
