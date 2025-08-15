/*
  # Add Performance Update Trigger
  
  1. Changes
    - Creates trigger to update health scores when performance metrics change
    - Ensures health scores stay in sync with content performance
*/

-- Create trigger function to handle performance updates
CREATE OR REPLACE FUNCTION trigger_update_health_score_on_performance()
RETURNS TRIGGER AS $$
BEGIN
  -- Only trigger if performance metrics changed
  IF (
    NEW.instagram_performance IS DISTINCT FROM OLD.instagram_performance OR
    NEW.tiktok_performance IS DISTINCT FROM OLD.tiktok_performance
  ) THEN
    -- Update health score for the affected client
    PERFORM update_client_health_score(NEW.user_id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger on content_calendar table
DROP TRIGGER IF EXISTS update_health_score_on_performance_change ON content_calendar;

CREATE TRIGGER update_health_score_on_performance_change
  AFTER UPDATE OF instagram_performance, tiktok_performance
  ON content_calendar
  FOR EACH ROW
  EXECUTE FUNCTION trigger_update_health_score_on_performance();

-- Refresh all health scores to ensure they're up to date
DO $$ 
DECLARE
  r_client RECORD;
BEGIN
  FOR r_client IN (
    SELECT id FROM profiles WHERE role = 'client'
  ) LOOP
    PERFORM update_client_health_score(r_client.id);
  END LOOP;
END $$;