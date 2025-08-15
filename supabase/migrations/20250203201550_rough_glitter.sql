/*
  # Add performance update function

  1. New Functions
    - `update_content_performance`: Function to update platform-specific performance metrics
  
  2. Changes
    - Adds proper error handling and validation
    - Ensures platform and performance values are valid
    - Updates health scores after performance changes
*/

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