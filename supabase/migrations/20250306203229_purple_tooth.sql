/*
  # Fix health score constraints and function

  1. Changes
    - Make engagement_rate nullable in client_health_scores table
    - Add default values for metrics
    - Drop and recreate health score function with consistent parameter names

  2. Security
    - Maintain existing RLS policies
*/

-- Make engagement_rate nullable and add defaults for metrics
ALTER TABLE client_health_scores 
  ALTER COLUMN engagement_rate DROP NOT NULL,
  ALTER COLUMN content_count_30d SET DEFAULT 0,
  ALTER COLUMN viral_content_30d SET DEFAULT 0,
  ALTER COLUMN health_score SET DEFAULT 0;

-- Drop existing function first to avoid parameter name conflicts
DROP FUNCTION IF EXISTS update_client_health_score(uuid);

-- Recreate function with consistent parameter name
CREATE FUNCTION update_client_health_score(client_id uuid)
RETURNS void AS $$
DECLARE
  total_posts INT;
  below_avg INT;
  avg_posts INT;
  above_avg INT;
  viral_posts INT;
  engagement FLOAT;
  consistency FLOAT;
  final_score INT;
  health_status TEXT;
BEGIN
  -- Get post performance counts
  SELECT 
    COALESCE(COUNT(*), 0),
    COALESCE(COUNT(*) FILTER (WHERE performance = 'below_average'), 0),
    COALESCE(COUNT(*) FILTER (WHERE performance = 'average'), 0),
    COALESCE(COUNT(*) FILTER (WHERE performance = 'above_average'), 0),
    COALESCE(COUNT(*) FILTER (WHERE performance = 'viral'), 0)
  INTO 
    total_posts,
    below_avg,
    avg_posts,
    above_avg,
    viral_posts
  FROM content_calendar 
  WHERE user_id = client_id 
  AND date >= NOW() - INTERVAL '30 days';

  -- Calculate content consistency (posts per week)
  consistency := CASE 
    WHEN total_posts = 0 THEN 0
    ELSE (total_posts::FLOAT / 4.0) * 100
  END;

  -- Calculate engagement rate
  engagement := CASE 
    WHEN total_posts = 0 THEN 0
    ELSE (((avg_posts * 1) + (above_avg * 2) + (viral_posts * 3))::FLOAT / total_posts) * 100
  END;

  -- Calculate final health score
  final_score := GREATEST(0, LEAST(100, (
    COALESCE(consistency, 0) * 0.4 + 
    COALESCE(engagement, 0) * 0.6
  )::INT));

  -- Determine health status
  health_status := CASE
    WHEN final_score >= 80 THEN 'excellent'
    WHEN final_score >= 60 THEN 'good'
    WHEN final_score >= 40 THEN 'fair'
    ELSE 'needs_attention'
  END;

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
    above_average_posts
  ) VALUES (
    client_id,
    consistency,
    engagement,
    total_posts,
    viral_posts,
    final_score,
    health_status,
    below_avg,
    avg_posts,
    above_avg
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
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql;