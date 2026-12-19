-- Optional proof-of-purchase image on a review. Additive.
-- The bucket is PRIVATE: receipts and payment screenshots can show personal
-- details, so only the backend (service_role) can read them, and it hands
-- admins short-lived signed links.
ALTER TABLE customer_reviews ADD COLUMN IF NOT EXISTS proof_path TEXT;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('review-proofs', 'review-proofs', false, 4194304, ARRAY['image/jpeg','image/png','image/webp'])
ON CONFLICT (id) DO NOTHING;
