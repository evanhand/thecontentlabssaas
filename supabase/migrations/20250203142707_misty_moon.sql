/*
  # Update Social Media Stats Schema

  1. Changes
    - Ensures social_media_stats table exists with correct structure
    - Adds or updates indexes and policies
    - Preserves existing data
*/

-- Safely create table if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'social_media_stats') THEN
    CREATE TABLE social_media_stats (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      client_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
      platform text NOT NULL,
      period text NOT NULL,
      follower_count integer NOT NULL,
      created_at timestamptz DEFAULT now(),
      updated_at timestamptz DEFAULT now(),
      UNIQUE(client_id, platform, period)
    );
  END IF;
END $$;

-- Enable RLS if not already enabled
ALTER TABLE social_media_stats ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Admins can manage all stats" ON social_media_stats;
DROP POLICY IF EXISTS "Users can view their own stats" ON social_media_stats;

-- Create or update policies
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

-- Create indexes if they don't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_social_media_stats_client') THEN
    CREATE INDEX idx_social_media_stats_client ON social_media_stats(client_id);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_social_media_stats_platform') THEN
    CREATE INDEX idx_social_media_stats_platform ON social_media_stats(platform);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_social_media_stats_period') THEN
    CREATE INDEX idx_social_media_stats_period ON social_media_stats(period);
  END IF;
END $$;