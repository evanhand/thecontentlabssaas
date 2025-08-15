/*
  # Update SOPs category structure

  1. Changes
    - Make category column nullable since we're using category_id now
    - Set default empty category for existing records
*/

-- Make category column nullable
ALTER TABLE sops ALTER COLUMN category DROP NOT NULL;

-- Set default empty category for existing records
UPDATE sops SET category = '' WHERE category IS NULL;