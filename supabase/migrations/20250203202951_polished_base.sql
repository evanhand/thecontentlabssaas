-- Drop existing function
DROP FUNCTION IF EXISTS update_content_performance(uuid, text, text);

-- Create or replace the performance update function with proper error handling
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

  -- Update the appropriate performance column using a direct update
  EXECUTE format(
    'UPDATE content_calendar SET %I = $1 WHERE id = $2',
    p_platform || '_performance'
  ) USING p_performance, p_content_id;

  -- Update health scores
  IF v_user_id IS NOT NULL THEN
    PERFORM update_client_health_score(v_user_id);
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION update_content_performance(uuid, text, text) TO authenticated;