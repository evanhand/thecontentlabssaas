/*
  # Reset Health Scores to 100%

  1. Changes
    - Sets all client health scores to 100%
    - Marks all clients as 'excellent' status
    - Sets performance metrics to maximum values
*/

-- Reset all health scores to 100%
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
  id as client_id,
  100 as engagement_rate,
  COALESCE((
    SELECT COUNT(*) 
    FROM content_calendar cc 
    WHERE cc.user_id = profiles.id 
    AND cc.date >= CURRENT_DATE - INTERVAL '30 days'
  ), 0) as content_count_30d,
  COALESCE((
    SELECT COUNT(*) 
    FROM content_calendar cc 
    WHERE cc.user_id = profiles.id 
    AND cc.date >= CURRENT_DATE - INTERVAL '30 days'
    AND (cc.instagram_performance = 'viral' OR cc.tiktok_performance = 'viral')
  ), 0) as viral_content_30d,
  0 as below_average_posts,
  0 as average_posts,
  COALESCE((
    SELECT COUNT(*) 
    FROM content_calendar cc 
    WHERE cc.user_id = profiles.id 
    AND cc.date >= CURRENT_DATE - INTERVAL '30 days'
  ), 0) as above_average_posts,
  COALESCE((
    SELECT SUM(follower_count) 
    FROM social_media_stats 
    WHERE client_id = profiles.id
  ), 0) as total_follower_growth,
  100 as health_score,
  'excellent' as health_status
FROM profiles
WHERE role = 'client'
ON CONFLICT (client_id) 
DO UPDATE SET
  engagement_rate = 100,
  health_score = 100,
  health_status = 'excellent',
  below_average_posts = 0,
  average_posts = 0,
  above_average_posts = EXCLUDED.above_average_posts,
  updated_at = now();