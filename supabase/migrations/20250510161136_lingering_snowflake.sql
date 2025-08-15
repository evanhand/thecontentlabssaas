-- Add username column to social_media_analytics table if it doesn't exist
ALTER TABLE social_media_analytics
ADD COLUMN IF NOT EXISTS username TEXT;

-- Update existing analytics entries with usernames from profiles
UPDATE social_media_analytics sma
SET username = 
  CASE 
    WHEN sma.platform = 'tiktok' THEN p.tiktok_username
    WHEN sma.platform = 'instagram' THEN p.instagram_username
    ELSE NULL
  END
FROM profiles p
WHERE sma.client_id = p.id
AND sma.username IS NULL;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_social_media_analytics_username 
ON social_media_analytics(username)
WHERE username IS NOT NULL;

-- Update the upsert function to include username
CREATE OR REPLACE FUNCTION upsert_social_media_analytics(
  p_client_id uuid,
  p_analytics jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Validate admin role or self
  IF NOT (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    ) OR auth.uid() = p_client_id
  ) THEN
    RAISE EXCEPTION 'Only admins or the account owner can update analytics data';
  END IF;

  -- Perform the upsert
  INSERT INTO social_media_analytics (
    client_id,
    platform,
    date,
    views,
    followers,
    likes,
    shares,
    comments,
    duration,
    transcript,
    post_url,
    username
  )
  SELECT
    p_client_id,
    (item->>'platform')::text,
    (item->>'date')::date,
    (item->>'views')::integer,
    (item->>'followers')::integer,
    (item->>'likes')::integer,
    (item->>'shares')::integer,
    (item->>'comments')::integer,
    (item->>'duration')::integer,
    item->>'transcript',
    item->>'post_url',
    item->>'username'
  FROM jsonb_array_elements(p_analytics) AS item
  ON CONFLICT (client_id, platform, date, post_url) 
  DO UPDATE SET
    views = EXCLUDED.views,
    followers = EXCLUDED.followers,
    likes = EXCLUDED.likes,
    shares = EXCLUDED.shares,
    comments = EXCLUDED.comments,
    duration = EXCLUDED.duration,
    transcript = EXCLUDED.transcript,
    username = EXCLUDED.username,
    updated_at = now();
END;
$$;