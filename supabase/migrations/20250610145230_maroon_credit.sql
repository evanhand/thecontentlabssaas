/*
  # Create Scrapes Table
  
  1. New Tables
    - `scrapes`
      - `id` (bigint, primary key)
      - `user_id` (uuid, references profiles)
      - `platform` (text)
      - `timestamp` (timestamptz)
      - `name` (text)
      - `following` (integer)
      - `fans` (integer)
      - `heart` (integer)
      - `webVideoUrl` (text)
      - `caption` (text)
      - `duration` (integer)
      - `hashtags` (text[])
      - `playCount` (integer)
      - `likeCount` (integer)
      - `commentCount` (integer)
      - `shareCount` (integer)
      - `collectCount` (integer)
      - `subtitleLanguage` (text)
      - `subtitleLink` (text)
      - `transcript` (text)
  
  2. Security
    - Enable RLS
    - Add policies for:
      - Admins can manage all scrapes
      - Users can view their own scrapes
*/

-- Create scrapes table
CREATE TABLE scrapes (
  id bigint PRIMARY KEY,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  platform text,
  timestamp timestamptz DEFAULT now(),
  name text,
  following integer,
  fans integer,
  heart integer,
  webVideoUrl text,
  caption text,
  duration integer,
  hashtags text[],
  playCount integer,
  likeCount integer,
  commentCount integer,
  shareCount integer,
  collectCount integer,
  subtitleLanguage text,
  subtitleLink text,
  transcript text
);

-- Enable RLS
ALTER TABLE scrapes ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Admins can manage all scrapes"
  ON scrapes
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Users can view their own scrapes"
  ON scrapes
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX idx_scrapes_user_id ON scrapes(user_id);
CREATE INDEX idx_scrapes_platform ON scrapes(platform);
CREATE INDEX idx_scrapes_timestamp ON scrapes(timestamp);

-- Create function to insert or update scrape data
CREATE OR REPLACE FUNCTION upsert_scrape_data(
  p_id bigint,
  p_user_id uuid,
  p_platform text,
  p_name text,
  p_following integer,
  p_fans integer,
  p_heart integer,
  p_webVideoUrl text,
  p_caption text,
  p_duration integer,
  p_hashtags text[],
  p_playCount integer,
  p_likeCount integer,
  p_commentCount integer,
  p_shareCount integer,
  p_collectCount integer,
  p_subtitleLanguage text,
  p_subtitleLink text,
  p_transcript text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Insert or update scrape data
  INSERT INTO scrapes (
    id,
    user_id,
    platform,
    timestamp,
    name,
    following,
    fans,
    heart,
    webVideoUrl,
    caption,
    duration,
    hashtags,
    playCount,
    likeCount,
    commentCount,
    shareCount,
    collectCount,
    subtitleLanguage,
    subtitleLink,
    transcript
  )
  VALUES (
    p_id,
    p_user_id,
    p_platform,
    now(),
    p_name,
    p_following,
    p_fans,
    p_heart,
    p_webVideoUrl,
    p_caption,
    p_duration,
    p_hashtags,
    p_playCount,
    p_likeCount,
    p_commentCount,
    p_shareCount,
    p_collectCount,
    p_subtitleLanguage,
    p_subtitleLink,
    p_transcript
  )
  ON CONFLICT (id) 
  DO UPDATE SET
    user_id = EXCLUDED.user_id,
    platform = EXCLUDED.platform,
    timestamp = EXCLUDED.timestamp,
    name = EXCLUDED.name,
    following = EXCLUDED.following,
    fans = EXCLUDED.fans,
    heart = EXCLUDED.heart,
    webVideoUrl = EXCLUDED.webVideoUrl,
    caption = EXCLUDED.caption,
    duration = EXCLUDED.duration,
    hashtags = EXCLUDED.hashtags,
    playCount = EXCLUDED.playCount,
    likeCount = EXCLUDED.likeCount,
    commentCount = EXCLUDED.commentCount,
    shareCount = EXCLUDED.shareCount,
    collectCount = EXCLUDED.collectCount,
    subtitleLanguage = EXCLUDED.subtitleLanguage,
    subtitleLink = EXCLUDED.subtitleLink,
    transcript = EXCLUDED.transcript;
END;
$$;