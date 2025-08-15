/*
  # Fix Health Score Calculation System

  1. Changes
    - Improve health score calculation logic
    - Add better error handling
    - Fix trigger conditions
    - Ensure scores are calculated for all clients
    - Add logging for debugging

  2. Security
    - Functions run with security definer
    - Proper error handling and validation
*/

-- Improve health score calculation function with better error handling and logging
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
  -- Log start of calculation
  RAISE NOTICE 'Starting health score calculation for client %', p_client_id;

  -- Verify client exists and is actually a client
  IF NOT EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = p_client_id 
    AND role = 'client'
  ) THEN
    RAISE NOTICE 'Client % not found or not a client role', p_client_id;
    RETURN;
  END IF;

  -- Get content metrics for last 30 days
  SELECT
    COUNT(*) as total_content,
    COUNT(*) FILTER (WHERE instagram_performance = 'viral' OR tiktok_performance = 'viral') as viral_count,
    COUNT(*) FILTER (WHERE instagram_performance = 'below_average' OR tiktok_performance = 'below_average') as below_avg_count,
    COUNT(*) FILTER (WHERE instagram_performance = 'average' OR tiktok_performance = 'average') as avg_count,
    COUNT(*) FILTER (WHERE instagram_performance = 'above_average' OR tiktok_performance = 'above_average') as above_avg_count
  INTO
    v_content_count,
    v_viral_content,
    v_below_average,
    v_average,
    v_above_average
  FROM content_calendar
  WHERE user_id = p_client_id
  AND date >= v_last_30_days_start;

  -- Log content metrics
  RAISE NOTICE 'Content metrics for %: total=%, viral=%, below=%, avg=%, above=%',
    p_client_id, v_content_count, v_viral_content, v_below_average, v_average, v_above_average;

  -- Calculate engagement rate (prevent division by zero)
  v_engagement_rate := CASE 
    WHEN v_content_count > 0 THEN
      (COALESCE(v_viral_content, 0) * 100 + 
       COALESCE(v_above_average, 0) * 75 + 
       COALESCE(v_average, 0) * 50 + 
       COALESCE(v_below_average, 0) * 25)::FLOAT / v_content_count
    ELSE 0
  END;

  -- Calculate content consistency (posts per week)
  v_content_consistency := LEAST((v_content_count::FLOAT / 4) * 25, 100);

  -- Calculate total follower growth
  SELECT COALESCE(SUM(
    CASE 
      WHEN period = 'final' OR period = 'month_2' THEN follower_count
      WHEN period = 'starting' THEN -follower_count
      ELSE 0
    END
  ), 0)
  INTO v_total_follower_growth
  FROM social_media_stats
  WHERE client_id = p_client_id
  AND period IN ('starting', 'month_2', 'final');

  -- Calculate overall health score
  v_health_score := (
    v_engagement_rate * 0.4 +           -- 40% weight for engagement
    v_content_consistency * 0.3 +       -- 30% weight for consistency
    (v_viral_content * 10) +           -- Bonus for viral content
    LEAST(v_total_follower_growth * 0.01, 20)  -- Up to 20% bonus for follower growth
  );

  -- Ensure health score stays within 0-100 range
  v_health_score := GREATEST(LEAST(v_health_score, 100), 0);

  -- Determine health status
  v_health_status := CASE
    WHEN v_health_score >= 80 THEN 'excellent'
    WHEN v_health_score >= 60 THEN 'good'
    WHEN v_health_score >= 40 THEN 'fair'
    ELSE 'needs_attention'
  END;

  -- Log calculated values
  RAISE NOTICE 'Calculated values for %: score=%, status=%, engagement=%, consistency=%',
    p_client_id, v_health_score, v_health_status, v_engagement_rate, v_content_consistency;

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

  RAISE NOTICE 'Successfully updated health score for client %', p_client_id;

EXCEPTION WHEN OTHERS THEN
  -- Log error details
  RAISE WARNING 'Error updating health score for client %: % %', 
    p_client_id, SQLERRM, SQLSTATE;
END;
$$;

-- Ensure client health score trigger function
CREATE OR REPLACE FUNCTION ensure_client_health_score()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Only create health score for clients
  IF NEW.role = 'client' THEN
    -- Create initial health score record with default values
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

    -- Calculate initial health score
    PERFORM update_client_health_score(NEW.id);
  END IF;
  RETURN NEW;
END;
$$;

-- Recreate trigger for new clients
DROP TRIGGER IF EXISTS ensure_client_health_score_trigger ON profiles;
CREATE TRIGGER ensure_client_health_score_trigger
  AFTER INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION ensure_client_health_score();

-- Recalculate health scores for all existing clients
DO $$
DECLARE
  client_record RECORD;
  v_count INTEGER := 0;
BEGIN
  FOR client_record IN 
    SELECT id 
    FROM profiles 
    WHERE role = 'client'
  LOOP
    BEGIN
      PERFORM update_client_health_score(client_record.id);
      v_count := v_count + 1;
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'Failed to update health score for client %: %', client_record.id, SQLERRM;
    END;
  END LOOP;
  
  RAISE NOTICE 'Updated health scores for % clients', v_count;
END;
$$;