/*
  # Update SOPs table structure

  1. Changes
    - Make content column nullable since we're using file storage now
*/

-- Make content column nullable
ALTER TABLE sops ALTER COLUMN content DROP NOT NULL;

-- Add default empty content for existing records
UPDATE sops SET content = '' WHERE content IS NULL;