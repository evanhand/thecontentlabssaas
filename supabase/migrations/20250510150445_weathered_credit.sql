/*
  # Create Social Media Analytics Table
  
  1. New Tables
    - `social_media_analytics`
      - `id` (uuid, primary key)
      - `client_id` (uuid, references profiles)
      - `platform` (text)
      - `date` (date)
      - `views` (integer)
      - `followers` (integer)
      - `likes` (integer)
      - `shares` (integer)
      - `comments` (integer)
      - `duration` (integer, in seconds)
      - `transcript` (text)
      - `post_url` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS
    - Add policies for:
      - Admins can manage all analytics
      - Users can view their own analytics
*/

-- Create social_media_analytics table
CREATE TABLE social_media_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  platform text NOT NULL CHECK (platform IN ('tiktok', 'instagram')),
  date date NOT NULL,
  views integer,
  followers integer,
  likes integer,
  shares integer,
  comments integer,
  duration integer, -- in seconds
  transcript text,
  post_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE social_media_analytics ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Admins can manage all analytics"
  ON social_media_analytics
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Users can view their own analytics"
  ON social_media_analytics
  FOR SELECT
  TO authenticated
  USING (client_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX idx_social_media_analytics_client_id ON social_media_analytics(client_id);
CREATE INDEX idx_social_media_analytics_platform ON social_media_analytics(platform);
CREATE INDEX idx_social_media_analytics_date ON social_media_analytics(date);
CREATE INDEX idx_social_media_analytics_client_platform ON social_media_analytics(client_id, platform);

-- Create trigger function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_social_media_analytics_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
CREATE TRIGGER update_social_media_analytics_timestamp
  BEFORE UPDATE ON social_media_analytics
  FOR EACH ROW
  EXECUTE FUNCTION update_social_media_analytics_timestamp();

-- Create function to bulk upsert analytics data
CREATE OR REPLACE FUNCTION upsert_social_media_analytics(
  p_client_id uuid,
  p_analytics jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Validate admin role
  IF NOT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Only admins can update analytics data';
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
    post_url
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
    item->>'post_url'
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
    updated_at = now();
END;
$$;