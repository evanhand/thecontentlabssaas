/*
  # Remove decimals from health scores

  1. Changes
    - Modify health_score column to be integer instead of double precision
    - Round existing health scores to whole numbers
    - Update trigger function to return integer scores

  2. Security
    - Maintains existing RLS policies
*/

-- Modify the health_score column to be integer
ALTER TABLE client_health_scores 
  ALTER COLUMN health_score TYPE integer 
  USING ROUND(health_score)::integer;

-- Update the trigger function to return integer scores
CREATE OR REPLACE FUNCTION trigger_update_health_score() 
RETURNS TRIGGER AS $$
DECLARE
  v_total_content integer;
  v_viral_content integer;
  v_above_average integer;
  v_average integer;
  v_below_average integer;
  v_health_score integer;
  v_health_status text;
BEGIN
  -- Count content by performance level for the last 30 days
  SELECT
    COUNT(*) FILTER (WHERE performance = 'viral') as viral_count,
    COUNT(*) FILTER (WHERE performance = 'above_average') as above_avg_count,
    COUNT(*) FILTER (WHERE performance = 'average') as avg_count,
    COUNT(*) FILTER (WHERE performance = 'below_average') as below_avg_count,
    COUNT(*) as total_count
  INTO 
    v_viral_content,
    v_above_average,
    v_average,
    v_below_average,
    v_total_content
  FROM content_calendar
  WHERE user_id = NEW.user_id
    AND date >= CURRENT_DATE - INTERVAL '30 days';

  -- Calculate health score (0-100)
  v_health_score := ROUND(
    CASE 
      WHEN v_total_content = 0 THEN 0
      ELSE (
        (v_viral_content * 100 + 
         v_above_average * 75 + 
         v_average * 50 + 
         v_below_average * 25) / 
        GREATEST(v_total_content, 1)
      )
    END
  )::integer;

  -- Determine health status
  v_health_status := 
    CASE
      WHEN v_health_score >= 90 THEN 'excellent'
      WHEN v_health_score >= 70 THEN 'good'
      WHEN v_health_score >= 50 THEN 'fair'
      ELSE 'needs_attention'
    END;

  -- Update or insert health score
  INSERT INTO client_health_scores (
    client_id,
    health_score,
    health_status,
    viral_content_30d,
    above_average_posts,
    average_posts,
    below_average_posts
  )
  VALUES (
    NEW.user_id,
    v_health_score,
    v_health_status,
    v_viral_content,
    v_above_average,
    v_average,
    v_below_average
  )
  ON CONFLICT (client_id) DO UPDATE
  SET
    health_score = EXCLUDED.health_score,
    health_status = EXCLUDED.health_status,
    viral_content_30d = EXCLUDED.viral_content_30d,
    above_average_posts = EXCLUDED.above_average_posts,
    average_posts = EXCLUDED.average_posts,
    below_average_posts = EXCLUDED.below_average_posts,
    updated_at = now();

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;