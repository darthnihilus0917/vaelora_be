-- Qualities ticked on a review (communication, punctuality, ...). Additive.
ALTER TABLE customer_reviews ADD COLUMN IF NOT EXISTS tags TEXT[] NOT NULL DEFAULT '{}';
