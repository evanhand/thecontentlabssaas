/*
  # Fix performance tracking

  1. Changes
    - Add proper RLS policies for performance updates
    - Add trigger to update health scores on performance changes
*/

-- Update RLS policies to allow performance updates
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

-- Create trigger to update health scores on performance changes
CREATE OR REPLACE FUNCTION trigger_health_score_update()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.instagram_performance IS DISTINCT FROM OLD.instagram_performance OR
     NEW.tiktok_performance IS DISTINCT FROM OLD.tiktok_performance THEN
    PERFORM update_client_health_score(NEW.user_id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_health_score_on_performance_change
  AFTER UPDATE OF instagram_performance, tiktok_performance ON content_calendar
  FOR EACH ROW
  EXECUTE FUNCTION trigger_health_score_update();