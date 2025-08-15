-- Add completed status to content_status enum if it doesn't exist
DO $$ 
BEGIN
  ALTER TYPE content_status ADD VALUE IF NOT EXISTS 'completed';
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;