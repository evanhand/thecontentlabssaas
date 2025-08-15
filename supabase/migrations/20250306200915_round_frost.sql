/*
  # Add Health Score Calculation System

  1. New Functions
    - `trigger_update_health_score()`: Triggers health score updates when content changes
    - `trigger_update_health_score_on_performance()`: Triggers updates when performance metrics change
    - `update_client_health_score()`: Calculates health scores based on content metrics

  2. Changes
    - Add triggers on content_calendar table for automatic health score updates
    - Add function to calculate initial health scores for clients without them
    - Ensure all clients have health scores by running initial calculation

  3. Security
    - Functions are security definer to run with elevated privileges
*/

-- Function to update health scores when content changes
CREATE OR REPLACE FUNCTION trigger_update_health_score()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Call the health score update function
  PERFORM update_client_health_score(
    CASE
      WHEN TG_OP = 'DELETE' THEN OLD.user_id
      ELSE NEW.user_id
    END
  );
  RETURN NEW;
END;
$$;

-- Function to update health scores when performance metrics change
CREATE OR REPLACE FUNCTION trigger_update_health_score_on_performance()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF (OLD.instagram_performance IS DISTINCT FROM NEW.instagram_performance) OR 
     (OLD.tiktok_performance IS DISTINCT FROM NEW.tiktok_performance) THEN
    PERFORM update_client_health_score(NEW.user_id);
  END IF;
  RETURN NEW;
END;
$$;

-- Main function to calculate and update client health scores
CREATE OR REPLACE FUNCTION update_client_health_score(p_client_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_content_count INTEGER;
  v_viral_content INTEGER;
  v_below_average INTEGER;
  v_average INTEGER;
  v_above_average INTEGER;
  v_engagement_rate FLOAT;
  v_content_consistency FLOAT;
  v_health_score FLOAT;
  v_health_status TEXT;
  v_total_follower_growth INTEGER;
BEGIN
  -- Get content metrics for last 30 days
  SELECT 
    COUNT(*),
    COUNT(*) FILTER (WHERE instagram_performance = 'viral' OR tiktok_performance = 'viral'),
    COUNT(*) FILTER (WHERE instagram_performance = 'below_average' OR tiktok_performance = 'below_average'),
    COUNT(*) FILTER (WHERE instagram_performance = 'average' OR tiktok_performance = 'average'),
    COUNT(*) FILTER (WHERE instagram_performance = 'above_average' OR tiktok_performance = 'above_average')
  INTO 
    v_content_count,
    v_viral_content,
    v_below_average,
    v_average,
    v_above_average
  FROM content_calendar
  WHERE user_id = p_client_id
  AND date >= CURRENT_DATE - INTERVAL '30 days';

  -- Calculate engagement rate (weighted average of performance)
  v_engagement_rate := CASE 
    WHEN v_content_count > 0 THEN
      (v_viral_content * 100 + v_above_average * 75 + v_average * 50 + v_below_average * 25)::FLOAT / v_content_count
    ELSE 0
  END;

  -- Calculate content consistency (posts per week)
  v_content_consistency := v_content_count::FLOAT / 4;

  -- Calculate total follower growth
  SELECT COALESCE(SUM(follower_count), 0)
  INTO v_total_follower_growth
  FROM social_media_stats
  WHERE client_id = p_client_id
  AND period = 'final';

  -- Calculate overall health score
  v_health_score := (
    v_engagement_rate * 0.4 +  -- 40% weight for engagement
    v_content_consistency * 30 + -- 30% weight for consistency
    (v_viral_content * 10) -- 10% bonus for each viral post
  );

  -- Determine health status
  v_health_status := CASE
    WHEN v_health_score >= 80 THEN 'excellent'
    WHEN v_health_score >= 60 THEN 'good'
    WHEN v_health_score >= 40 THEN 'fair'
    ELSE 'needs_attention'
  END;

  -- Update or insert health score
  INSERT INTO client_health_scores (
    client_id,
    health_score,
    health_status,
    content_consistency,
    engagement_rate,
    content_count_30d,
    viral_content_30d,
    below_average_posts,
    average_posts,
    above_average_posts,
    total_follower_growth
  )
  VALUES (
    p_client_id,
    v_health_score,
    v_health_status,
    v_content_consistency,
    v_engagement_rate,
    v_content_count,
    v_viral_content,
    v_below_average,
    v_average,
    v_above_average,
    v_total_follower_growth
  )
  ON CONFLICT (client_id) DO UPDATE SET
    health_score = EXCLUDED.health_score,
    health_status = EXCLUDED.health_status,
    content_consistency = EXCLUDED.content_consistency,
    engagement_rate = EXCLUDED.engagement_rate,
    content_count_30d = EXCLUDED.content_count_30d,
    viral_content_30d = EXCLUDED.viral_content_30d,
    below_average_posts = EXCLUDED.below_average_posts,
    average_posts = EXCLUDED.average_posts,
    above_average_posts = EXCLUDED.above_average_posts,
    total_follower_growth = EXCLUDED.total_follower_growth,
    updated_at = now();
END;
$$;

-- Add triggers to content_calendar table
DROP TRIGGER IF EXISTS update_health_score_on_content_change ON content_calendar;
CREATE TRIGGER update_health_score_on_content_change
  AFTER INSERT OR DELETE OR UPDATE
  ON content_calendar
  FOR EACH ROW
  EXECUTE FUNCTION trigger_update_health_score();

DROP TRIGGER IF EXISTS update_health_score_on_performance_change ON content_calendar;
CREATE TRIGGER update_health_score_on_performance_change
  AFTER UPDATE OF instagram_performance, tiktok_performance
  ON content_calendar
  FOR EACH ROW
  EXECUTE FUNCTION trigger_update_health_score_on_performance();

-- Calculate initial health scores for all clients without them
DO $$
DECLARE
  client_record RECORD;
BEGIN
  FOR client_record IN 
    SELECT id 
    FROM profiles 
    WHERE role = 'client'
    AND NOT EXISTS (
      SELECT 1 
      FROM client_health_scores 
      WHERE client_id = profiles.id
    )
  LOOP
    PERFORM update_client_health_score(client_record.id);
  END LOOP;
END;
$$;