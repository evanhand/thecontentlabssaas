-- Drop existing table if it exists
DROP TABLE IF EXISTS social_media_stats;

-- Create social media stats table with proper constraints
CREATE TABLE social_media_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  platform text NOT NULL,
  period text NOT NULL,
  follower_count integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(client_id, platform, period)
);

-- Enable RLS
ALTER TABLE social_media_stats ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Admins can manage all stats"
  ON social_media_stats
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Users can view their own stats"
  ON social_media_stats
  FOR SELECT
  TO authenticated
  USING (client_id = auth.uid());

-- Create indexes
CREATE INDEX idx_social_media_stats_client ON social_media_stats(client_id);
CREATE INDEX idx_social_media_stats_platform ON social_media_stats(platform);
CREATE INDEX idx_social_media_stats_period ON social_media_stats(period);

-- Create trigger to update updated_at
CREATE OR REPLACE FUNCTION update_social_media_stats_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_social_media_stats_timestamp
  BEFORE UPDATE ON social_media_stats
  FOR EACH ROW
  EXECUTE FUNCTION update_social_media_stats_updated_at();