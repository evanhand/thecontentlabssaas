/*
  # Fix Missing Health Scores
  
  1. Changes
    - Create health scores for any clients missing them
    - Ensure all clients with performance data have scores
    - Force recalculation for all clients
*/

-- Create health scores for any clients missing them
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
)
SELECT 
  p.id as client_id,
  0 as engagement_rate,
  0 as content_count_30d,
  0 as viral_content_30d,
  0 as below_average_posts,
  0 as average_posts,
  0 as above_average_posts,
  0 as total_follower_growth,
  0 as health_score,
  'needs_attention' as health_status
FROM profiles p
LEFT JOIN client_health_scores chs ON chs.client_id = p.id
WHERE p.role = 'client' 
AND chs.client_id IS NULL;

-- Force recalculation of all health scores
DO $$ 
DECLARE
  r_client RECORD;
BEGIN
  FOR r_client IN (
    SELECT id FROM profiles WHERE role = 'client'
  ) LOOP
    -- Force update health score
    PERFORM update_client_health_score(r_client.id);
  END LOOP;
END $$;