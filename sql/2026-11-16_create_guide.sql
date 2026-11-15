-- The Vaelora Guide: educational Watch Guide + Perfume Guide content.
-- Run in the Supabase SQL editor (same manual-record convention as the other
-- files in this folder). Purely additive: new tables only, nothing existing
-- is altered. Rolling back = DROP these four tables; no product, inventory or
-- stock data is touched.
--
-- Nothing is public until BOTH the entry and its category are 'published' and
-- the entry's image is 'approved'. The backend enforces this in its queries
-- (src/controllers/publicGuidesController.js) — RLS is on with no policies, so
-- the service_role backend is the only reader/writer.

CREATE TABLE IF NOT EXISTS guide_categories (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  module      TEXT NOT NULL CHECK (module IN ('watch-guide','perfume-guide')),
  slug        TEXT NOT NULL CHECK (slug ~ '^[a-z0-9-]{1,60}$'),
  title       TEXT NOT NULL,
  summary     TEXT NOT NULL DEFAULT '',
  sort_order  INT  NOT NULL DEFAULT 0,
  status      TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  UNIQUE (module, slug)
);

-- One row per image file in R2. Keys are stored, never full URLs: the backend
-- builds URLs from R2_PUBLIC_URL, so a domain change needs no data change.
CREATE TABLE IF NOT EXISTS guide_assets (
  object_key     TEXT PRIMARY KEY,
  media_type     TEXT NOT NULL CHECK (media_type IN ('image/webp','image/svg+xml','image/png','image/jpeg')),
  width          INT CHECK (width > 0),
  height         INT CHECK (height > 0),
  alt_text       TEXT NOT NULL,
  sha256         TEXT NOT NULL,
  review_status  TEXT NOT NULL DEFAULT 'pending' CHECK (review_status IN ('pending','approved','rejected')),
  notes          TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS guide_entries (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  category_id     BIGINT NOT NULL REFERENCES guide_categories(id) ON DELETE RESTRICT,
  slug            TEXT NOT NULL CHECK (slug ~ '^[a-z0-9-]{1,80}$'),
  title           TEXT NOT NULL,
  summary         TEXT NOT NULL DEFAULT '',
  body_markdown   TEXT NOT NULL DEFAULT '',
  asset_key       TEXT REFERENCES guide_assets(object_key) ON DELETE RESTRICT,
  seo_title       TEXT,
  seo_description TEXT,
  status          TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  sort_order      INT  NOT NULL DEFAULT 0,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  published_at    TIMESTAMPTZ,
  UNIQUE (category_id, slug)
);

-- Real Vaelora products that illustrate an entry. products.id is BIGINT here.
-- Only rows with verified = true are ever shown; stock/price are never copied
-- here — the API reads them live from the existing catalogue.
CREATE TABLE IF NOT EXISTS guide_product_links (
  guide_entry_id  BIGINT NOT NULL REFERENCES guide_entries(id) ON DELETE CASCADE,
  product_id      BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  explanation     TEXT NOT NULL DEFAULT '',
  verified        BOOLEAN NOT NULL DEFAULT false,
  sort_order      INT NOT NULL DEFAULT 0,
  PRIMARY KEY (guide_entry_id, product_id)
);

CREATE INDEX IF NOT EXISTS guide_entries_category_status_idx ON guide_entries (category_id, status, sort_order);
CREATE INDEX IF NOT EXISTS guide_product_links_product_idx ON guide_product_links (product_id);

ALTER TABLE guide_categories     ENABLE ROW LEVEL SECURITY;
ALTER TABLE guide_assets         ENABLE ROW LEVEL SECURITY;
ALTER TABLE guide_entries        ENABLE ROW LEVEL SECURITY;
ALTER TABLE guide_product_links  ENABLE ROW LEVEL SECURITY;
