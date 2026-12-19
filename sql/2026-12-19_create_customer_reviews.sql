-- Customer reviews of the shop (1-5 stars, optional name and comment).
-- Purely additive. Rolling back = DROP TABLE customer_reviews.
-- New reviews are 'pending' and only 'approved' rows are ever public. RLS is on
-- with no policies, so the service_role backend is the only reader/writer.
-- No IP address, email or other contact detail is stored.

CREATE TABLE IF NOT EXISTS customer_reviews (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  rating        SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  reviewer_name TEXT CHECK (char_length(reviewer_name) BETWEEN 1 AND 60),  -- NULL = anonymous
  comment       TEXT NOT NULL DEFAULT '' CHECK (char_length(comment) <= 1000),
  status        TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','hidden')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  moderated_at  TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS customer_reviews_status_created_idx ON customer_reviews (status, created_at DESC);

ALTER TABLE customer_reviews ENABLE ROW LEVEL SECURITY;
