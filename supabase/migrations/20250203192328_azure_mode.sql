-- Add separate performance columns for Instagram and TikTok
ALTER TABLE content_calendar
DROP COLUMN IF EXISTS performance,
ADD COLUMN instagram_performance text CHECK (
  instagram_performance IN ('below_average', 'average', 'above_average', 'viral')
),
ADD COLUMN tiktok_performance text CHECK (
  tiktok_performance IN ('below_average', 'average', 'above_average', 'viral')
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_content_calendar_instagram_performance 
ON content_calendar(instagram_performance);

CREATE INDEX IF NOT EXISTS idx_content_calendar_tiktok_performance 
ON content_calendar(tiktok_performance);

-- Update health score calculation to consider both platforms
CREATE OR REPLACE FUNCTION calculate_engagement_rate(p_user_id uuid)
RETURNS float AS $$
DECLARE
  total_content integer;
  high_performing_instagram integer;
  high_performing_tiktok integer;
BEGIN
  -- Count total published content and high-performing content for both platforms
  SELECT 
    COUNT(*),
    COUNT(CASE WHEN cc.instagram_performance IN ('above_average', 'viral') THEN 1 END),
    COUNT(CASE WHEN cc.tiktok_performance IN ('above_average', 'viral') THEN 1 END)
  INTO 
    total_content,
    high_performing_instagram,
    high_performing_tiktok
  FROM content_calendar cc
  WHERE 
    cc.user_id = p_user_id
    AND cc.status = 'published'
    AND cc.date >= CURRENT_DATE - INTERVAL '30 days';

  -- Calculate combined engagement rate (average of both platforms)
  RETURN CASE 
    WHEN total_content > 0 THEN 
      ROUND((
        (COALESCE(high_performing_instagram::float, 0) / NULLIF(total_content, 0) * 100) +
        (COALESCE(high_performing_tiktok::float, 0) / NULLIF(total_content, 0) * 100)
      ) / 2::numeric, 2)
    ELSE 0
  END;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;