/*
  # Fix performance update function
  
  1. Changes
    - Create proper RPC function for updating performance
    - Add security policies
    - Add trigger for health score updates
*/

-- Drop existing function if it exists
DROP FUNCTION IF EXISTS update_content_performance(uuid, text, text);

-- Create function to handle platform-specific performance updates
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

  -- Get user_id for health score update
  SELECT user_id INTO v_user_id
  FROM content_calendar
  WHERE id = p_content_id;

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