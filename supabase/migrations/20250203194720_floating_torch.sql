-- Drop existing check constraints if they exist
ALTER TABLE content_calendar
DROP CONSTRAINT IF EXISTS content_calendar_instagram_performance_check,
DROP CONSTRAINT IF EXISTS content_calendar_tiktok_performance_check;

-- Add proper check constraints
ALTER TABLE content_calendar
ADD CONSTRAINT content_calendar_instagram_performance_check
  CHECK (instagram_performance IS NULL OR instagram_performance IN ('below_average', 'average', 'above_average', 'viral')),
ADD CONSTRAINT content_calendar_tiktok_performance_check
  CHECK (tiktok_performance IS NULL OR tiktok_performance IN ('below_average', 'average', 'above_average', 'viral'));

-- Update function to handle platform-specific performance updates
CREATE OR REPLACE FUNCTION update_content_performance(
  p_content_id uuid,
  p_platform text,
  p_performance text
)
RETURNS void AS $$
BEGIN
  IF p_platform = 'instagram' THEN
    UPDATE content_calendar
    SET instagram_performance = p_performance
    WHERE id = p_content_id;
  ELSIF p_platform = 'tiktok' THEN
    UPDATE content_calendar
    SET tiktok_performance = p_performance
    WHERE id = p_content_id;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;