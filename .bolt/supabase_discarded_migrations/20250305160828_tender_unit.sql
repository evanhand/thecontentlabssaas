/*
  # Fix Health Score Calculation
  
  1. Changes
    - Ensures all clients start at 100% health score
    - Only changes scores when performance metrics exist
    - Resets and recalculates all scores
*/

-- Drop existing trigger
DROP TRIGGER IF EXISTS update_health_score_on_performance_change ON content_calendar;

-- Update the health score calculation function
CREATE OR REPLACE FUNCTION update_client_health_score(p_client_id uuid)
RETURNS void AS $$
DECLARE
  v_content_count integer;
  v_viral_count integer;
  v_below_average integer;
  v_average integer;
  v_above_average integer;
  v_total_follower_growth integer;
  v_health_score float;
  v_health_status text;
  v_performance_score float;
  v_has_performance_data boolean;
BEGIN
  -- Check if client has any performance data
  SELECT EXISTS (
    SELECT 1 FROM content_calendar cc
    WHERE cc.user_id = p_client_id
    AND cc.date >= CURRENT_DATE - INTERVAL '30 days'
    AND cc.status = 'published'
    AND (cc.instagram_performance IS NOT NULL OR cc.tiktok_performance IS NOT NULL)
  ) INTO v_has_performance_data;

  -- If no performance data exists, set to 100%
  IF NOT v_has_performance_data THEN
    INSERT INTO client_health_scores (
      client_id,
      engagement_rate,
      content_count_30d,
      viral_content_30d,
      below_average_posts,
      average_posts,
      above_average_posts,
      total_follower_growth,
      health_score,
      health_status
    ) VALUES (
      p_client_id,
      100, -- 100% engagement rate
      0,   -- no content yet
      0,   -- no viral content yet
      0,   -- no below average posts
      0,   -- no average posts
      0,   -- no above average posts
      0,   -- no follower growth yet
      100, -- 100% health score
      'excellent'
    )
    ON CONFLICT (client_id) DO UPDATE SET
      engagement_rate = 100,
      health_score = 100,
      health_status = 'excellent',
      updated_at = now();
    
    RETURN;
  END IF;

  -- Get content counts and performance breakdown
  SELECT 
    COUNT(*),
    COUNT(CASE WHEN cc.instagram_performance = 'viral' OR cc.tiktok_performance = 'viral' THEN 1 END),
    COUNT(CASE WHEN cc.instagram_performance = 'below_average' OR cc.tiktok_performance = 'below_average' THEN 1 END),
    COUNT(CASE WHEN cc.instagram_performance = 'average' OR cc.tiktok_performance = 'average' THEN 1 END),
    COUNT(CASE WHEN cc.instagram_performance = 'above_average' OR cc.tiktok_performance = 'above_average' THEN 1 END)
  INTO 
    v_content_count,
    v_viral_count,
    v_below_average,
    v_average,
    v_above_average
  FROM content_calendar cc
  WHERE 
    cc.user_id = p_client_id
    AND cc.date >= CURRENT_DATE - INTERVAL '30 days'
    AND cc.status = 'published';

  -- Calculate performance score (60%)
  v_performance_score := CASE 
    WHEN v_content_count > 0 THEN
      (
        (v_viral_count * 100 + 
         v_above_average * 75 + 
         v_average * 50 + 
         v_below_average * 25) / 
        (v_content_count * 100.0)
      ) * 100
    ELSE 100 -- Default to 100% if no content
  END;

  -- Calculate follower growth (40%)
  WITH platform_growth AS (
    SELECT 
      platform,
      COALESCE(
        CASE 
          WHEN month_2 IS NOT NULL THEN month_2 - starting
          WHEN month_1 IS NOT NULL THEN month_1 - starting
          ELSE final - starting
        END,
        0
      ) as growth
    FROM (
      SELECT 
        platform,
        MAX(CASE WHEN period = 'starting' THEN follower_count END) as starting,
        MAX(CASE WHEN period = 'month_1' THEN follower_count END) as month_1,
        MAX(CASE WHEN period = 'month_2' THEN follower_count END) as month_2,
        MAX(CASE WHEN period = 'final' THEN follower_count END) as final
      FROM social_media_stats
      WHERE client_id = p_client_id
      GROUP BY platform
    ) platform_stats
  )
  SELECT COALESCE(SUM(growth), 0)
  INTO v_total_follower_growth
  FROM platform_growth;

  -- Calculate final health score (60/40 split)
  v_health_score := ROUND((
    (v_performance_score * 0.60) +  -- Performance: 60%
    (CASE                          -- Follower Growth: 40%
      WHEN v_total_follower_growth > 1000 THEN 100
      WHEN v_total_follower_growth > 500 THEN 80
      WHEN v_total_follower_growth > 100 THEN 60
      WHEN v_total_follower_growth > 0 THEN 40
      ELSE 100 -- Default to 100% if no growth data
    END * 0.40)
  )::numeric, 2);

  -- Determine health status
  v_health_status := CASE
    WHEN v_health_score >= 75 THEN 'excellent'
    WHEN v_health_score >= 50 THEN 'good'
    WHEN v_health_score >= 25 THEN 'fair'
    ELSE 'needs_attention'
  END;

  -- Update health scores
  INSERT INTO client_health_scores (
    client_id,
    engagement_rate,
    content_count_30d,
    viral_content_30d,
    below_average_posts,
    average_posts,
    above_average_posts,
    total_follower_growth,
    health_score,
    health_status
  ) VALUES (
    p_client_id,
    v_performance_score,
    v_content_count,
    v_viral_count,
    v_below_average,
    v_average,
    v_above_average,
    v_total_follower_growth,
    v_health_score,
    v_health_status
  )
  ON CONFLICT (client_id) DO UPDATE SET
    engagement_rate = EXCLUDED.engagement_rate,
    content_count_30d = EXCLUDED.content_count_30d,
    viral_content_30d = EXCLUDED.viral_content_30d,
    below_average_posts = EXCLUDED.below_average_posts,
    average_posts = EXCLUDED.average_posts,
    above_average_posts = EXCLUDED.above_average_posts,
    total_follower_growth = EXCLUDED.total_follower_growth,
    health_score = EXCLUDED.health_score,
    health_status = EXCLUDED.health_status,
    updated_at = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate performance trigger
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

-- Create trigger
CREATE TRIGGER update_health_score_on_performance_change
  AFTER UPDATE OF instagram_performance, tiktok_performance
  ON content_calendar
  FOR EACH ROW
  EXECUTE FUNCTION trigger_update_health_score_on_performance();

-- Reset and recalculate all health scores
DO $$ 
DECLARE
  r_client RECORD;
BEGIN
  -- Delete existing scores
  DELETE FROM client_health_scores;
  
  -- Recalculate for all clients
  FOR r_client IN (
    SELECT id FROM profiles WHERE role = 'client'
  ) LOOP
    PERFORM update_client_health_score(r_client.id);
  END LOOP;
END $$;