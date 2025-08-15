/*
  # Add follower growth to health score calculation

  1. Changes
    - Update health score calculation to include follower growth
    - Add total_follower_growth column to client_health_scores
    - Modify update_client_health_score function to calculate follower growth

  2. Details
    - Follower growth is calculated by comparing starting and current followers
    - Growth contributes 10% to the overall health score
    - Other metrics weights adjusted:
      - Content consistency: 35%
      - Engagement rate: 35%
      - Content count: 10%
      - Viral content: 10%
      - Follower growth: 10%
*/

-- Add total_follower_growth column
ALTER TABLE client_health_scores
ADD COLUMN IF NOT EXISTS total_follower_growth integer DEFAULT 0;

-- Update the function to calculate health scores with follower growth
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
  -- Get metrics
  v_consistency := calculate_content_consistency(p_client_id);
  v_engagement := calculate_engagement_rate(p_client_id);
  
  -- Get content counts including performance breakdown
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

  -- Calculate total follower growth across platforms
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

  -- Calculate health score with follower growth
  v_health_score := ROUND((
    (v_consistency * 0.35) + 
    (v_engagement * 0.35) +
    (LEAST(v_content_count * 2, 100) * 0.10) +
    (LEAST(v_viral_count * 10, 100) * 0.10) +
    (CASE 
      WHEN v_total_follower_growth > 0 THEN 100
      WHEN v_total_follower_growth = 0 THEN 50
      ELSE 0
    END * 0.10)
  )::numeric, 2);

  -- Determine health status
  v_health_status := CASE
    WHEN v_consistency >= 80 AND v_engagement >= 70 THEN 'excellent'
    WHEN v_consistency >= 60 AND v_engagement >= 50 THEN 'good'
    WHEN v_consistency >= 40 AND v_engagement >= 30 THEN 'fair'
    ELSE 'needs_attention'
  END;

  -- Update or insert health score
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