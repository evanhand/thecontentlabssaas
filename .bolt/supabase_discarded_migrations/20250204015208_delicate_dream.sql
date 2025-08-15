-- Update health score calculation to use platform-specific performance columns
CREATE OR REPLACE FUNCTION calculate_engagement_rate(p_user_id uuid)
RETURNS float AS $$
DECLARE
  total_content integer;
  high_performing_content integer;
BEGIN
  -- Count total published content and high-performing content
  SELECT 
    COUNT(*),
    COUNT(CASE 
      WHEN instagram_performance IN ('above_average', 'viral') OR 
           tiktok_performance IN ('above_average', 'viral') 
      THEN 1 
    END)
  INTO 
    total_content,
    high_performing_content
  FROM content_calendar cc
  WHERE 
    cc.user_id = p_user_id
    AND cc.status = 'published'
    AND cc.date >= CURRENT_DATE - INTERVAL '30 days';

  -- Calculate engagement rate
  RETURN CASE 
    WHEN total_content > 0 THEN 
      ROUND((high_performing_content::float / total_content::float * 100)::numeric, 2)
    ELSE 0
  END;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update client health score calculation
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
BEGIN
  -- Get content counts including performance breakdown
  SELECT 
    COUNT(*),
    COUNT(CASE WHEN instagram_performance = 'viral' OR tiktok_performance = 'viral' THEN 1 END),
    COUNT(CASE WHEN instagram_performance = 'below_average' OR tiktok_performance = 'below_average' THEN 1 END),
    COUNT(CASE WHEN instagram_performance = 'average' OR tiktok_performance = 'average' THEN 1 END),
    COUNT(CASE WHEN instagram_performance = 'above_average' OR tiktok_performance = 'above_average' THEN 1 END)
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

  -- Calculate consistency
  v_consistency := calculate_content_consistency(p_client_id);
  
  -- Calculate engagement rate
  v_engagement := calculate_engagement_rate(p_client_id);

  -- Calculate follower growth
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

  -- Calculate health score
  v_health_score := ROUND((
    (v_consistency * 0.35) + 
    (v_engagement * 0.35) +
    (LEAST(v_content_count * 2, 100) * 0.10) +
    (LEAST(v_viral_count * 10, 100) * 0.10) +
    (CASE 
      WHEN v_total_follower_growth > 1000 THEN 100
      WHEN v_total_follower_growth > 500 THEN 80
      WHEN v_total_follower_growth > 100 THEN 60
      WHEN v_total_follower_growth > 0 THEN 40
      ELSE 20
    END * 0.10)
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
    v_engagement,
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