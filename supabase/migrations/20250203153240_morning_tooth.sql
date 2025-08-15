-- Drop existing table and recreate with correct structure
DROP TABLE IF EXISTS social_media_stats;

CREATE TABLE social_media_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  platform text NOT NULL CHECK (platform IN ('tiktok', 'instagram', 'facebook', 'youtube')),
  period text NOT NULL CHECK (period IN ('starting', 'month_1', 'month_2', 'final')),
  follower_count integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(client_id, platform, period)
);

-- Enable RLS
ALTER TABLE social_media_stats ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Admins can manage all stats" ON social_media_stats;
DROP POLICY IF EXISTS "Users can view their own stats" ON social_media_stats;

-- Create more specific policies
CREATE POLICY "Admins can view all stats"
  ON social_media_stats
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can insert stats"
  ON social_media_stats
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update stats"
  ON social_media_stats
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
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
CREATE INDEX idx_social_media_stats_composite ON social_media_stats(client_id, platform, period);

-- Create trigger function for updated_at
CREATE OR REPLACE FUNCTION update_social_media_stats_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS update_social_media_stats_timestamp ON social_media_stats;
CREATE TRIGGER update_social_media_stats_timestamp
  BEFORE UPDATE ON social_media_stats
  FOR EACH ROW
  EXECUTE FUNCTION update_social_media_stats_updated_at();