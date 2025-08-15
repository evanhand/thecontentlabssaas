-- Update health score calculation to emphasize performance and growth
CREATE OR REPLACE FUNCTION update_client_health_score(p_client_id uuid)
RETURNS void AS $$
DECLARE
  v_consistency float;
  v_engagement float;
  v_content_count integer;
  v_viral_count integer;
  v_below_average integer;
  v_average integer;
  v_above_average integer;
  v_total_follower_growth integer;
  v_health_score float;
  v_health_status text;
  v_performance_score float;
BEGIN
  -- Get content counts and performance breakdown
  SELECT 
    COUNT(*),
    COUNT(CASE WHEN cc.performance = 'viral' THEN 1 END),
    COUNT(CASE WHEN cc.performance = 'below_average' THEN 1 END),
    COUNT(CASE WHEN cc.performance = 'average' THEN 1 END),
    COUNT(CASE WHEN cc.performance = 'above_average' THEN 1 END)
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

  -- Calculate performance score (40%)
  v_performance_score := CASE 
    WHEN v_content_count > 0 THEN
      (
        (v_viral_count * 100 + 
         v_above_average * 75 + 
         v_average * 50 + 
         v_below_average * 25) / 
        (v_content_count * 100.0)
      ) * 100
    ELSE 0
  END;

  -- Calculate consistency (20%)
  v_consistency := calculate_content_consistency(p_client_id);

  -- Calculate follower growth score (40%)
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

  -- Calculate final health score
  v_health_score := ROUND((
    (v_performance_score * 0.40) +  -- Performance: 40%
    (v_consistency * 0.20) +        -- Consistency: 20%
    (CASE                          -- Follower Growth: 40%
      WHEN v_total_follower_growth > 1000 THEN 100
      WHEN v_total_follower_growth > 500 THEN 80
      WHEN v_total_follower_growth > 100 THEN 60
      WHEN v_total_follower_growth > 0 THEN 40
      WHEN v_total_follower_growth = 0 THEN 20
      ELSE 0
    END * 0.40)
  )::numeric, 2);

  -- Determine health status
  v_health_status := CASE
    WHEN v_health_score >= 80 THEN 'excellent'
    WHEN v_health_score >= 60 THEN 'good'
    WHEN v_health_score >= 40 THEN 'fair'
    ELSE 'needs_attention'
  END;

  -- Update health scores
  INSERT INTO client_health_scores (
    client_id,
    content_consistency,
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
    v_consistency,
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
    content_consistency = EXCLUDED.content_consistency,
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