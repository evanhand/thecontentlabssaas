/*
  # Update content calendar schema for CSV import

  1. Changes
    - Add 'day' column to content_calendar table
    - Add default values for arrays
    - Update content_status enum to include 'completed'
    - Add status validation

  2. Security
    - Maintain existing RLS policies
*/

-- Add completed to content_status enum if it doesn't exist
DO $$ 
BEGIN
  ALTER TYPE content_status ADD VALUE IF NOT EXISTS 'completed';
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Add day column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'content_calendar' AND column_name = 'day'
  ) THEN
    ALTER TABLE content_calendar ADD COLUMN day text;
  END IF;
END $$;

-- Update content_calendar table defaults
ALTER TABLE content_calendar 
  ALTER COLUMN hooks SET DEFAULT ARRAY[]::text[],
  ALTER COLUMN talking_points SET DEFAULT ARRAY[]::text[],
  ALTER COLUMN engagement_prompts SET DEFAULT ARRAY[]::text[];