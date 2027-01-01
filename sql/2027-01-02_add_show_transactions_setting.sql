-- On/off switch for the storefront Transactions section (Settings page in
-- the admin). Run once in the Supabase SQL editor. Safe to run twice.
-- Defaults to ON so the section behaves exactly as before until it is
-- switched off.

ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS show_transactions BOOLEAN NOT NULL DEFAULT true;
