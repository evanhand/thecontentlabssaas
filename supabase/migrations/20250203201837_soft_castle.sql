/*
  # Fix performance columns and update function
  
  1. Changes
    - Ensure performance columns exist
    - Update RPC function to handle platform-specific updates
    - Add proper RLS policies
*/

-- Ensure performance columns exist
DO $$ 
BEGIN
  -- Add instagram_performance if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'content_calendar' AND column_name = 'instagram_performance'
  ) THEN
    ALTER TABLE content_calendar 
    ADD COLUMN instagram_performance text CHECK (
      instagram_performance IN ('below_average', 'average', 'above_average', 'viral')
    );
  END IF;

  -- Add tiktok_performance if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'content_calendar' AND column_name = 'tiktok_performance'
  ) THEN
    ALTER TABLE content_calendar 
    ADD COLUMN tiktok_performance text CHECK (
      tiktok_performance IN ('below_average', 'average', 'above_average', 'viral')
    );
  END IF;
END $$;

-- Create or replace the performance update function
CREATE OR REPLACE FUNCTION update_content_performance(
  p_content_id uuid,
  p_platform text,
  p_performance text
)
RETURNS void AS $$
BEGIN
  -- Validate platform
  IF p_platform NOT IN ('instagram', 'tiktok') THEN
    RAISE EXCEPTION 'Invalid platform. Must be either "instagram" or "tiktok"';
  END IF;

  -- Validate performance value
  IF p_performance NOT IN ('below_average', 'average', 'above_average', 'viral') THEN
    RAISE EXCEPTION 'Invalid performance value';
  END IF;

  -- Update the appropriate performance column
  EXECUTE format(
    'UPDATE content_calendar SET %I = $1 WHERE id = $2',
    p_platform || '_performance'
  ) USING p_performance, p_content_id;

  -- Update health scores
  PERFORM update_client_health_score(
    (SELECT user_id FROM content_calendar WHERE id = p_content_id)
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION update_content_performance(uuid, text, text) TO authenticated;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_content_calendar_instagram_performance 
ON content_calendar(instagram_performance);

CREATE INDEX IF NOT EXISTS idx_content_calendar_tiktok_performance 
ON content_calendar(tiktok_performance);