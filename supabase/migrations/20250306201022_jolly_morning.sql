/*
  # Fix Missing Health Scores and Improve Calculation System

  1. Changes
    - Add function to ensure all clients have health scores
    - Add trigger to calculate scores when client profiles are created
    - Improve health score calculation logic
    - Recalculate scores for all existing clients

  2. Security
    - Functions are security definer to run with elevated privileges
    - Added proper error handling
*/

-- Function to ensure client has a health score record
CREATE OR REPLACE FUNCTION ensure_client_health_score()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Only create health score for clients
  IF NEW.role = 'client' THEN
    -- Create initial health score record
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
    ) VALUES (
      NEW.id,
      0,  -- Initial health score
      'needs_attention',
      0,  -- Initial content consistency
      0,  -- Initial engagement rate
      0,  -- Initial content count
      0,  -- Initial viral content
      0,  -- Initial below average posts
      0,  -- Initial average posts
      0,  -- Initial above average posts
      0   -- Initial follower growth
    ) ON CONFLICT (client_id) DO NOTHING;

    -- Trigger initial health score calculation
    PERFORM update_client_health_score(NEW.id);
  END IF;
  RETURN NEW;
END;
$$;

-- Add trigger to create health score when client profile is created
DROP TRIGGER IF EXISTS ensure_client_health_score_trigger ON profiles;
CREATE TRIGGER ensure_client_health_score_trigger
  AFTER INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION ensure_client_health_score();

-- Improve health score calculation function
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
  v_last_30_days_start DATE := CURRENT_DATE - INTERVAL '30 days';
BEGIN
  -- Get content metrics for last 30 days with better performance metrics
  WITH performance_metrics AS (
    SELECT
      COUNT(*) as total_content,
      COUNT(*) FILTER (WHERE instagram_performance = 'viral' OR tiktok_performance = 'viral') as viral_count,
      COUNT(*) FILTER (WHERE instagram_performance = 'below_average' OR tiktok_performance = 'below_average') as below_avg_count,
      COUNT(*) FILTER (WHERE instagram_performance = 'average' OR tiktok_performance = 'average') as avg_count,
      COUNT(*) FILTER (WHERE instagram_performance = 'above_average' OR tiktok_performance = 'above_average') as above_avg_count
    FROM content_calendar
    WHERE user_id = p_client_id
    AND date >= v_last_30_days_start
  )
  SELECT
    total_content,
    viral_count,
    below_avg_count,
    avg_count,
    above_avg_count
  INTO
    v_content_count,
    v_viral_content,
    v_below_average,
    v_average,
    v_above_average
  FROM performance_metrics;

  -- Calculate engagement rate with weighted performance
  v_engagement_rate := CASE 
    WHEN v_content_count > 0 THEN
      (v_viral_content * 100 + v_above_average * 75 + v_average * 50 + v_below_average * 25)::FLOAT / 
      GREATEST(v_content_count, 1) -- Prevent division by zero
    ELSE 0
  END;

  -- Calculate content consistency (posts per week, max score of 100)
  v_content_consistency := LEAST((v_content_count::FLOAT / 4) * 25, 100);

  -- Calculate total follower growth
  SELECT COALESCE(SUM(
    CASE 
      WHEN period = 'final' THEN follower_count
      WHEN period = 'starting' THEN -follower_count
      ELSE 0
    END
  ), 0)
  INTO v_total_follower_growth
  FROM social_media_stats
  WHERE client_id = p_client_id
  AND period IN ('starting', 'final');

  -- Calculate overall health score with improved weighting
  v_health_score := (
    v_engagement_rate * 0.4 +           -- 40% weight for engagement
    v_content_consistency * 0.3 +       -- 30% weight for consistency
    (v_viral_content * 10) +           -- Bonus for viral content
    LEAST(v_total_follower_growth * 0.01, 20)  -- Up to 20% bonus for follower growth
  );

  -- Ensure health score stays within 0-100 range
  v_health_score := GREATEST(LEAST(v_health_score, 100), 0);

  -- Determine health status with clear thresholds
  v_health_status := CASE
    WHEN v_health_score >= 80 THEN 'excellent'
    WHEN v_health_score >= 60 THEN 'good'
    WHEN v_health_score >= 40 THEN 'fair'
    ELSE 'needs_attention'
  END;

  -- Update or insert health score with all metrics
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
    total_follower_growth,
    updated_at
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
    v_total_follower_growth,
    now()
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
    updated_at = EXCLUDED.updated_at;

EXCEPTION WHEN OTHERS THEN
  -- Log error and re-raise
  RAISE NOTICE 'Error updating health score for client %: %', p_client_id, SQLERRM;
  RAISE;
END;
$$;

-- Create initial health scores for all clients without them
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

-- Recalculate all existing health scores to ensure consistency
DO $$
DECLARE
  client_record RECORD;
BEGIN
  FOR client_record IN 
    SELECT id 
    FROM profiles 
    WHERE role = 'client'
  LOOP
    PERFORM update_client_health_score(client_record.id);
  END LOOP;
END;
$$;