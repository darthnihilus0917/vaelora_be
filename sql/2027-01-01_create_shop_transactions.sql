-- Transactions shown on the storefront home page (carousel) and on the product
-- page of the watch they relate to. Managed from the admin "Transactions" page.
-- Purely additive. Rolling back = DROP TABLE shop_transactions.
-- Photos live in the public R2 bucket under site/transactions/. Only rows with
-- is_published = true are ever public. RLS is on with no policies, so the
-- service_role backend is the only reader/writer.

CREATE TABLE IF NOT EXISTS shop_transactions (
  id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title             TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 80),
  caption           TEXT NOT NULL DEFAULT '' CHECK (char_length(caption) <= 600),
  image_url         TEXT NOT NULL,
  image_storage_key TEXT NOT NULL,
  -- Optional: the product this transaction was about. Kept (as NULL) if the
  -- product is later deleted, so the entry stays on the home page.
  product_id        BIGINT REFERENCES products(id) ON DELETE SET NULL,
  transacted_on     DATE,
  is_published      BOOLEAN NOT NULL DEFAULT false,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS shop_transactions_published_idx
  ON shop_transactions (is_published, transacted_on DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS shop_transactions_product_idx ON shop_transactions (product_id);

ALTER TABLE shop_transactions ENABLE ROW LEVEL SECURITY;
