-- Add performance count columns to client_health_scores
ALTER TABLE client_health_scores
ADD COLUMN IF NOT EXISTS below_average_posts integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS average_posts integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS above_average_posts integer DEFAULT 0;

-- Update the function to calculate performance counts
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

  -- Calculate health score
  v_health_score := ROUND((
    (v_consistency * 0.4) + 
    (v_engagement * 0.4) +
    (LEAST(v_content_count * 2, 100) * 0.1) +
    (LEAST(v_viral_count * 10, 100) * 0.1)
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
    health_score = EXCLUDED.health_score,
    health_status = EXCLUDED.health_status,
    updated_at = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Refresh all health scores to include new metrics
DO $$
DECLARE
  r_client profiles%ROWTYPE;
BEGIN
  FOR r_client IN
    SELECT * FROM profiles WHERE role = 'client'
  LOOP
    PERFORM update_client_health_score(r_client.id);
  END LOOP;
END $$;