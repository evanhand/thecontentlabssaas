-- Drop existing performance-related functions
DROP FUNCTION IF EXISTS update_content_performance CASCADE;

-- Remove existing performance columns
ALTER TABLE content_calendar 
DROP COLUMN IF EXISTS instagram_performance CASCADE,
DROP COLUMN IF EXISTS tiktok_performance CASCADE;

-- Add fresh performance columns with proper constraints
ALTER TABLE content_calendar
ADD COLUMN instagram_performance text CHECK (
  instagram_performance IS NULL OR 
  instagram_performance IN ('below_average', 'average', 'above_average', 'viral')
),
ADD COLUMN tiktok_performance text CHECK (
  tiktok_performance IS NULL OR 
  tiktok_performance IN ('below_average', 'average', 'above_average', 'viral')
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_content_calendar_instagram_perf 
ON content_calendar(instagram_performance) 
WHERE instagram_performance IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_content_calendar_tiktok_perf 
ON content_calendar(tiktok_performance) 
WHERE tiktok_performance IS NOT NULL;

-- Create a simple, reliable performance update function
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
  EXECUTE format(
    'UPDATE content_calendar SET %I = $1 WHERE id = $2',
    p_platform || '_performance'
  ) USING p_performance, p_content_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION update_content_performance(uuid, text, text) TO authenticated;

-- Create policy for performance updates
DROP POLICY IF EXISTS "Allow performance updates" ON content_calendar;

CREATE POLICY "Allow performance updates"
  ON content_calendar
  FOR UPDATE
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );