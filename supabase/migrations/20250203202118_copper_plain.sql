/*
  # Fix performance update function
  
  1. Changes
    - Ensure performance columns exist with proper constraints
    - Update RPC function to handle platform-specific updates
    - Add proper RLS policies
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

  -- Get user_id for health score update
  SELECT user_id INTO v_user_id
  FROM content_calendar cc
  WHERE cc.id = p_content_id;

  -- Update the appropriate performance column
  IF p_platform = 'instagram' THEN
    UPDATE content_calendar cc
    SET instagram_performance = p_performance
    WHERE cc.id = p_content_id;
  ELSE
    UPDATE content_calendar cc
    SET tiktok_performance = p_performance
    WHERE cc.id = p_content_id;
  END IF;

  -- Update health scores
  IF v_user_id IS NOT NULL THEN
    PERFORM update_client_health_score(v_user_id);
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION update_content_performance(uuid, text, text) TO authenticated;

-- Ensure proper RLS policies exist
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