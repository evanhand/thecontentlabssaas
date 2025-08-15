/*
  # Enhanced Client Health Score System

  1. Changes
    - Add more detailed metrics to client_health_scores table
    - Add historical tracking
    - Improve health status categories
    - Add trend indicators and performance metrics
    
  2. New Columns
    - content_consistency: Score based on posting regularity
    - engagement_rate: Average engagement across platforms
    - content_count_30d: Content posted in last 30 days
    - viral_content_30d: Viral posts in last 30 days
    - below_average_posts: Count of below average performing posts
    - average_posts: Count of average performing posts
    - above_average_posts: Count of above average performing posts
    - total_follower_growth: Net follower growth across platforms
*/

-- Enhance client_health_scores table
ALTER TABLE client_health_scores
ADD COLUMN IF NOT EXISTS content_consistency double precision,
ADD COLUMN IF NOT EXISTS engagement_rate double precision NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS content_count_30d integer NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS viral_content_30d integer NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS below_average_posts integer NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS average_posts integer NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS above_average_posts integer NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_follower_growth integer NOT NULL DEFAULT 0;

-- Add constraint for health status values
ALTER TABLE client_health_scores
DROP CONSTRAINT IF EXISTS client_health_scores_health_status_check;

ALTER TABLE client_health_scores
ADD CONSTRAINT client_health_scores_health_status_check 
CHECK (health_status = ANY (ARRAY['excellent', 'good', 'fair', 'needs_attention']));

-- Create function to calculate health score
CREATE OR REPLACE FUNCTION calculate_client_health_score(
  p_content_consistency double precision,
  p_engagement_rate double precision,
  p_content_count integer,
  p_viral_count integer,
  p_follower_growth integer
) RETURNS double precision AS $$
DECLARE
  consistency_weight double precision := 0.25;
  engagement_weight double precision := 0.3;
  content_weight double precision := 0.2;
  viral_weight double precision := 0.15;
  growth_weight double precision := 0.1;
  
  consistency_score double precision;
  engagement_score double precision;
  content_score double precision;
  viral_score double precision;
  growth_score double precision;
BEGIN
  -- Content consistency score (0-100)
  consistency_score := LEAST(p_content_consistency * 100, 100);
  
  -- Engagement rate score (0-100)
  engagement_score := LEAST(p_engagement_rate * 100, 100);
  
  -- Content volume score (0-100)
  content_score := LEAST(p_content_count * 3.33, 100); -- Assumes ideal is 30 posts/month
  
  -- Viral content score (0-100)
  viral_score := LEAST(p_viral_count * 20, 100); -- 5 viral posts = perfect score
  
  -- Growth score (0-100)
  growth_score := CASE 
    WHEN p_follower_growth >= 10000 THEN 100
    WHEN p_follower_growth >= 5000 THEN 80
    WHEN p_follower_growth >= 1000 THEN 60
    WHEN p_follower_growth >= 500 THEN 40
    WHEN p_follower_growth > 0 THEN 20
    ELSE 0
  END;

  -- Calculate weighted average
  RETURN (
    consistency_score * consistency_weight +
    engagement_score * engagement_weight +
    content_score * content_weight +
    viral_score * viral_weight +
    growth_score * growth_weight
  );
END;
$$ LANGUAGE plpgsql;

-- Create function to determine health status
CREATE OR REPLACE FUNCTION determine_health_status(score double precision)
RETURNS text AS $$
BEGIN
  RETURN CASE
    WHEN score >= 80 THEN 'excellent'
    WHEN score >= 60 THEN 'good'
    WHEN score >= 40 THEN 'fair'
    ELSE 'needs_attention'
  END;
END;
$$ LANGUAGE plpgsql;

-- Create function to update client health score
CREATE OR REPLACE FUNCTION update_client_health_score(p_client_id uuid)
RETURNS void AS $$
DECLARE
  v_content_consistency double precision;
  v_engagement_rate double precision;
  v_content_count integer;
  v_viral_count integer;
  v_follower_growth integer;
  v_health_score double precision;
  v_health_status text;
  v_below_average integer;
  v_average integer;
  v_above_average integer;
BEGIN
  -- Calculate content metrics for last 30 days
  WITH content_metrics AS (
    SELECT
      COUNT(*) as total_content,
      COUNT(*) FILTER (WHERE performance = 'viral') as viral_count,
      COUNT(*) FILTER (WHERE performance = 'below_average') as below_avg,
      COUNT(*) FILTER (WHERE performance = 'average') as avg,
      COUNT(*) FILTER (WHERE performance = 'above_average') as above_avg
    FROM content_calendar
    WHERE user_id = p_client_id
    AND date >= CURRENT_DATE - INTERVAL '30 days'
  )
  SELECT
    total_content,
    viral_count,
    below_avg,
    avg,
    above_avg
  INTO
    v_content_count,
    v_viral_count,
    v_below_average,
    v_average,
    v_above_average
  FROM content_metrics;

  -- Calculate content consistency (posts per week)
  SELECT 
    COALESCE(COUNT(*) / 4.0, 0) 
  INTO v_content_consistency
  FROM content_calendar 
  WHERE user_id = p_client_id 
  AND date >= CURRENT_DATE - INTERVAL '30 days';

  -- Calculate average engagement rate
  SELECT 
    COALESCE(AVG(CASE 
      WHEN performance = 'viral' THEN 1.0
      WHEN performance = 'above_average' THEN 0.75
      WHEN performance = 'average' THEN 0.5
      WHEN performance = 'below_average' THEN 0.25
      ELSE 0
    END), 0)
  INTO v_engagement_rate
  FROM content_calendar
  WHERE user_id = p_client_id
  AND date >= CURRENT_DATE - INTERVAL '30 days';

  -- Calculate total follower growth
  SELECT 
    COALESCE(SUM(
      CASE 
        WHEN period = 'final' THEN follower_count
        WHEN period = 'starting' THEN -follower_count
        ELSE 0
      END
    ), 0)
  INTO v_follower_growth
  FROM social_media_stats
  WHERE client_id = p_client_id;

  -- Calculate health score
  v_health_score := calculate_client_health_score(
    v_content_consistency,
    v_engagement_rate,
    v_content_count,
    v_viral_count,
    v_follower_growth
  );

  -- Determine health status
  v_health_status := determine_health_status(v_health_score);

  -- Update or insert health score
  INSERT INTO client_health_scores (
    client_id,
    content_consistency,
    engagement_rate,
    content_count_30d,
    viral_content_30d,
    health_score,
    health_status,
    below_average_posts,
    average_posts,
    above_average_posts,
    total_follower_growth
  ) VALUES (
    p_client_id,
    v_content_consistency,
    v_engagement_rate,
    v_content_count,
    v_viral_count,
    v_health_score,
    v_health_status,
    v_below_average,
    v_average,
    v_above_average,
    v_follower_growth
  )
  ON CONFLICT (client_id) DO UPDATE SET
    content_consistency = EXCLUDED.content_consistency,
    engagement_rate = EXCLUDED.engagement_rate,
    content_count_30d = EXCLUDED.content_count_30d,
    viral_content_30d = EXCLUDED.viral_content_30d,
    health_score = EXCLUDED.health_score,
    health_status = EXCLUDED.health_status,
    below_average_posts = EXCLUDED.below_average_posts,
    average_posts = EXCLUDED.average_posts,
    above_average_posts = EXCLUDED.above_average_posts,
    total_follower_growth = EXCLUDED.total_follower_growth,
    updated_at = now();
END;
$$ LANGUAGE plpgsql;

-- Create trigger function to update health score on content changes
CREATE OR REPLACE FUNCTION trigger_update_health_score()
RETURNS trigger AS $$
BEGIN
  PERFORM update_client_health_score(
    CASE 
      WHEN TG_OP = 'DELETE' THEN OLD.user_id
      ELSE NEW.user_id
    END
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger function for performance changes
CREATE OR REPLACE FUNCTION trigger_update_health_score_on_performance()
RETURNS trigger AS $$
BEGIN
  IF OLD.instagram_performance IS DISTINCT FROM NEW.instagram_performance OR
     OLD.tiktok_performance IS DISTINCT FROM NEW.tiktok_performance THEN
    PERFORM update_client_health_score(NEW.user_id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers
DROP TRIGGER IF EXISTS update_health_score_on_content_change ON content_calendar;
CREATE TRIGGER update_health_score_on_content_change
AFTER INSERT OR UPDATE OR DELETE ON content_calendar
FOR EACH ROW
EXECUTE FUNCTION trigger_update_health_score();

DROP TRIGGER IF EXISTS update_health_score_on_performance_change ON content_calendar;
CREATE TRIGGER update_health_score_on_performance_change
AFTER UPDATE OF instagram_performance, tiktok_performance ON content_calendar
FOR EACH ROW
EXECUTE FUNCTION trigger_update_health_score_on_performance();