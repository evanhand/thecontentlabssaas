/*
  # Add performance tracking to content strategy calendar
  
  1. Changes
    - Safely adds performance tracking columns to content_strategy_calendar if they don't exist
    - Adds check constraints to ensure valid performance values
    - Creates indexes for performance queries
*/

-- Check if columns exist before adding them
DO $$ 
BEGIN
  -- Add instagram_performance column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'content_strategy_calendar' AND column_name = 'instagram_performance'
  ) THEN
    ALTER TABLE content_strategy_calendar ADD COLUMN instagram_performance text;
  END IF;
  
  -- Add tiktok_performance column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'content_strategy_calendar' AND column_name = 'tiktok_performance'
  ) THEN
    ALTER TABLE content_strategy_calendar ADD COLUMN tiktok_performance text;
  END IF;
END $$;

-- Add check constraints if they don't exist
DO $$ 
BEGIN
  -- Add instagram_performance check constraint if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.constraint_column_usage 
    WHERE table_name = 'content_strategy_calendar' AND constraint_name = 'content_strategy_calendar_instagram_performance_check'
  ) THEN
    ALTER TABLE content_strategy_calendar 
    ADD CONSTRAINT content_strategy_calendar_instagram_performance_check 
    CHECK (instagram_performance IS NULL OR instagram_performance IN ('below_average', 'average', 'above_average', 'viral'));
  END IF;
  
  -- Add tiktok_performance check constraint if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.constraint_column_usage 
    WHERE table_name = 'content_strategy_calendar' AND constraint_name = 'content_strategy_calendar_tiktok_performance_check'
  ) THEN
    ALTER TABLE content_strategy_calendar 
    ADD CONSTRAINT content_strategy_calendar_tiktok_performance_check 
    CHECK (tiktok_performance IS NULL OR tiktok_performance IN ('below_average', 'average', 'above_average', 'viral'));
  END IF;
END $$;

-- Create indexes if they don't exist
DO $$ 
BEGIN
  -- Create instagram_performance index if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE tablename = 'content_strategy_calendar' AND indexname = 'idx_content_strategy_calendar_instagram_performance'
  ) THEN
    CREATE INDEX idx_content_strategy_calendar_instagram_performance 
    ON content_strategy_calendar(instagram_performance) 
    WHERE instagram_performance IS NOT NULL;
  END IF;
  
  -- Create tiktok_performance index if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE tablename = 'content_strategy_calendar' AND indexname = 'idx_content_strategy_calendar_tiktok_performance'
  ) THEN
    CREATE INDEX idx_content_strategy_calendar_tiktok_performance 
    ON content_strategy_calendar(tiktok_performance) 
    WHERE tiktok_performance IS NOT NULL;
  END IF;
END $$;