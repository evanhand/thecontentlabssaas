/*
  # Add Client Health Score System

  1. New Functions
    - calculate_content_consistency: Measures content posting regularity
    - calculate_engagement_rate: Measures content performance
  
  2. New Table
    - client_health_scores: Stores health scores and metrics
    
  3. Security
    - RLS policies for admin-only access
*/

-- Create function to calculate content consistency
CREATE OR REPLACE FUNCTION calculate_content_consistency(p_user_id uuid)
RETURNS float AS $$
DECLARE
  content_days integer;
BEGIN
  -- Count days with content in the last 30 days
  SELECT 
    COUNT(DISTINCT date)::float
  INTO content_days
  FROM content_calendar cc
  WHERE 
    cc.user_id = p_user_id
    AND cc.date >= CURRENT_DATE - INTERVAL '30 days'
    AND cc.date <= CURRENT_DATE;

  -- Calculate consistency percentage
  RETURN ROUND((content_days / 30.0 * 100)::numeric, 2);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to calculate engagement rate
CREATE OR REPLACE FUNCTION calculate_engagement_rate(p_user_id uuid)
RETURNS float AS $$
DECLARE
  total_content integer;
  high_performing integer;
BEGIN
  -- Count total published content and high-performing content
  SELECT 
    COUNT(*),
    COUNT(CASE WHEN cc.performance IN ('above_average', 'viral') THEN 1 END)
  INTO 
    total_content,
    high_performing
  FROM content_calendar cc
  WHERE 
    cc.user_id = p_user_id
    AND cc.status = 'published'
    AND cc.date >= CURRENT_DATE - INTERVAL '30 days';

  -- Calculate engagement rate
  RETURN CASE 
    WHEN total_content > 0 THEN 
      ROUND((high_performing::float / total_content::float * 100)::numeric, 2)
    ELSE 0
  END;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create table for client health scores
CREATE TABLE client_health_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  content_consistency float NOT NULL,
  engagement_rate float NOT NULL,
  content_count_30d integer NOT NULL,
  viral_content_30d integer NOT NULL,
  health_score float NOT NULL,
  health_status text NOT NULL CHECK (health_status IN ('excellent', 'good', 'fair', 'needs_attention')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE client_health_scores ENABLE ROW LEVEL SECURITY;

-- Create policy for admin-only access
CREATE POLICY "Admin users can view health scores"
  ON client_health_scores
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create function to update health scores
CREATE OR REPLACE FUNCTION update_client_health_score(p_client_id uuid)
RETURNS void AS $$
DECLARE
  v_consistency float;
  v_engagement float;
  v_content_count integer;
  v_viral_count integer;
  v_health_score float;
  v_health_status text;
BEGIN
  -- Get metrics
  v_consistency := calculate_content_consistency(p_client_id);
  v_engagement := calculate_engagement_rate(p_client_id);
  
  -- Get content counts
  SELECT 
    COUNT(*),
    COUNT(CASE WHEN cc.performance = 'viral' THEN 1 END)
  INTO 
    v_content_count,
    v_viral_count
  FROM content_calendar cc
  WHERE 
    cc.user_id = p_client_id
    AND cc.date >= CURRENT_DATE - INTERVAL '30 days';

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
    health_score,
    health_status
  ) VALUES (
    p_client_id,
    v_consistency,
    v_engagement,
    v_content_count,
    v_viral_count,
    v_health_score,
    v_health_status
  )
  ON CONFLICT (client_id) DO UPDATE SET
    content_consistency = EXCLUDED.content_consistency,
    engagement_rate = EXCLUDED.engagement_rate,
    content_count_30d = EXCLUDED.content_count_30d,
    viral_content_30d = EXCLUDED.viral_content_30d,
    health_score = EXCLUDED.health_score,
    health_status = EXCLUDED.health_status,
    updated_at = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create unique index on client_id
CREATE UNIQUE INDEX client_health_scores_client_id_idx ON client_health_scores(client_id);

-- Create trigger function to update health scores
CREATE OR REPLACE FUNCTION trigger_update_health_score()
RETURNS trigger AS $$
BEGIN
  PERFORM update_client_health_score(
    CASE 
      WHEN TG_OP = 'DELETE' THEN OLD.user_id
      ELSE NEW.user_id
    END
  );
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create triggers to update health scores
CREATE TRIGGER update_health_score_on_content_change
  AFTER INSERT OR UPDATE OR DELETE ON content_calendar
  FOR EACH ROW
  EXECUTE FUNCTION trigger_update_health_score();

-- Initial population of health scores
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