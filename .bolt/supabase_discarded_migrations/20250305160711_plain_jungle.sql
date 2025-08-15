/*
  # Fix Performance Update Trigger
  
  1. Changes
    - Drops and recreates trigger function with proper error handling
    - Ensures trigger is properly registered
    - Adds logging for debugging
*/

-- Drop existing trigger and function
DROP TRIGGER IF EXISTS update_health_score_on_performance_change ON content_calendar;
DROP FUNCTION IF EXISTS trigger_update_health_score_on_performance();

-- Create improved trigger function with error handling and logging
CREATE OR REPLACE FUNCTION trigger_update_health_score_on_performance()
RETURNS TRIGGER AS $$
BEGIN
  -- Log performance changes for debugging
  RAISE NOTICE 'Performance update detected for content ID: %, User ID: %', NEW.id, NEW.user_id;
  RAISE NOTICE 'Old Instagram: %, New Instagram: %', OLD.instagram_performance, NEW.instagram_performance;
  RAISE NOTICE 'Old TikTok: %, New TikTok: %', OLD.tiktok_performance, NEW.tiktok_performance;

  -- Only trigger if performance metrics changed
  IF (
    NEW.instagram_performance IS DISTINCT FROM OLD.instagram_performance OR
    NEW.tiktok_performance IS DISTINCT FROM OLD.tiktok_performance
  ) THEN
    -- Update health score for the affected client
    BEGIN
      PERFORM update_client_health_score(NEW.user_id);
      RAISE NOTICE 'Health score updated successfully for user: %', NEW.user_id;
    EXCEPTION WHEN OTHERS THEN
      -- Log error but don't block the update
      RAISE WARNING 'Error updating health score: %', SQLERRM;
    END;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger with explicit schema reference
CREATE TRIGGER update_health_score_on_performance_change
  AFTER UPDATE OF instagram_performance, tiktok_performance
  ON public.content_calendar
  FOR EACH ROW
  EXECUTE FUNCTION trigger_update_health_score_on_performance();

-- Verify trigger is properly registered
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 
    FROM information_schema.triggers 
    WHERE trigger_name = 'update_health_score_on_performance_change'
    AND event_object_table = 'content_calendar'
  ) THEN
    RAISE EXCEPTION 'Trigger was not created successfully';
  END IF;
END $$;

-- Force a refresh of all health scores
DO $$ 
DECLARE
  r_client RECORD;
BEGIN
  -- Delete existing scores to force fresh calculation
  DELETE FROM client_health_scores;
  
  -- Recalculate for all clients
  FOR r_client IN (
    SELECT id FROM profiles WHERE role = 'client'
  ) LOOP
    PERFORM update_client_health_score(r_client.id);
  END LOOP;
END $$;