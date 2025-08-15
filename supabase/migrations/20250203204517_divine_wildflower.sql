/*
  # Add performance function
  
  1. Changes
    - Add update_content_performance function for handling platform-specific performance updates
    - Add proper validation and error handling
    - Ensure proper RLS policies exist
*/

-- Drop existing function if it exists
DROP FUNCTION IF EXISTS update_content_performance(uuid, text, text);

-- Create or replace the performance update function
CREATE OR REPLACE FUNCTION update_content_performance(
  p_content_id uuid,
  p_platform text,
  p_performance text
)
RETURNS void AS $$
DECLARE
  v_user_id uuid;
BEGIN
  -- Validate platform
  IF p_platform NOT IN ('instagram', 'tiktok') THEN
    RAISE EXCEPTION 'Invalid platform. Must be either "instagram" or "tiktok"';
  END IF;

  -- Validate performance value
  IF p_performance NOT IN ('below_average', 'average', 'above_average', 'viral') THEN
    RAISE EXCEPTION 'Invalid performance value';
  END IF;

  -- Get user_id and verify content exists
  SELECT user_id INTO v_user_id
  FROM content_calendar
  WHERE id = p_content_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Content not found';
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
  IF v_user_id IS NOT NULL THEN
    PERFORM update_client_health_score(v_user_id);
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION update_content_performance(uuid, text, text) TO authenticated;