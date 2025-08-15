-- Ensure performance columns exist with proper constraints
DO $$ 
BEGIN
  -- Add instagram_performance if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'content_calendar' AND column_name = 'instagram_performance'
  ) THEN
    ALTER TABLE content_calendar 
    ADD COLUMN instagram_performance text;
  END IF;

  -- Add tiktok_performance if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'content_calendar' AND column_name = 'tiktok_performance'
  ) THEN
    ALTER TABLE content_calendar 
    ADD COLUMN tiktok_performance text;
  END IF;
END $$;

-- Drop existing constraints if they exist
ALTER TABLE content_calendar
DROP CONSTRAINT IF EXISTS check_instagram_performance,
DROP CONSTRAINT IF EXISTS check_tiktok_performance;

-- Add check constraints
ALTER TABLE content_calendar
ADD CONSTRAINT check_instagram_performance 
  CHECK (instagram_performance IS NULL OR instagram_performance IN ('below_average', 'average', 'above_average', 'viral')),
ADD CONSTRAINT check_tiktok_performance 
  CHECK (tiktok_performance IS NULL OR tiktok_performance IN ('below_average', 'average', 'above_average', 'viral'));

-- Create indexes for better performance
DROP INDEX IF EXISTS idx_content_calendar_instagram_performance;
DROP INDEX IF EXISTS idx_content_calendar_tiktok_performance;

CREATE INDEX idx_content_calendar_instagram_performance 
ON content_calendar(instagram_performance)
WHERE instagram_performance IS NOT NULL;

CREATE INDEX idx_content_calendar_tiktok_performance 
ON content_calendar(tiktok_performance)
WHERE tiktok_performance IS NOT NULL;

-- Drop existing function if it exists
DROP FUNCTION IF EXISTS update_content_performance(uuid, text, text);

-- Create performance update function
CREATE OR REPLACE FUNCTION update_content_performance(
  p_content_id uuid,
  p_platform text,
  p_performance text
)
RETURNS void AS $$
DECLARE
  v_exists boolean;
BEGIN
  -- Check if content exists
  SELECT EXISTS(
    SELECT 1 FROM content_calendar WHERE id = p_content_id
  ) INTO v_exists;
  
  IF NOT v_exists THEN
    RAISE EXCEPTION 'Content with ID % not found', p_content_id;
  END IF;

  -- Validate platform
  IF p_platform NOT IN ('instagram', 'tiktok') THEN
    RAISE EXCEPTION 'Invalid platform. Must be either "instagram" or "tiktok"';
  END IF;

  -- Validate performance value
  IF p_performance NOT IN ('below_average', 'average', 'above_average', 'viral') THEN
    RAISE EXCEPTION 'Invalid performance value';
  END IF;

  -- Update the appropriate performance column
  IF p_platform = 'instagram' THEN
    UPDATE content_calendar
    SET instagram_performance = p_performance
    WHERE id = p_content_id;
  ELSE
    UPDATE content_calendar
    SET tiktok_performance = p_performance
    WHERE id = p_content_id;
  END IF;

  -- Update health scores
  PERFORM update_client_health_score(
    (SELECT user_id FROM content_calendar WHERE id = p_content_id)
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION update_content_performance(uuid, text, text) TO authenticated;