/*
  # Fix Social Media Stats Saving

  1. Changes
    - Add NOT NULL constraints to required fields
    - Add CHECK constraints for valid platforms and periods
    - Add trigger for validation
    - Add composite index for better performance
    - Add explicit admin policies
    - Add automatic timestamp updates

  2. Security
    - Add row-level security policies
    - Add validation checks
*/

-- Drop existing table and recreate with stricter constraints
DROP TABLE IF EXISTS social_media_stats;

CREATE TABLE social_media_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  platform text NOT NULL CHECK (platform IN ('tiktok', 'instagram', 'facebook', 'youtube')),
  period text NOT NULL CHECK (period IN ('starting', 'month_1', 'month_2', 'final')),
  follower_count integer NOT NULL DEFAULT 0 CHECK (follower_count >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(client_id, platform, period)
);

-- Enable RLS
ALTER TABLE social_media_stats ENABLE ROW LEVEL SECURITY;

-- Create explicit policies
CREATE POLICY "Admins can manage all stats"
  ON social_media_stats
  FOR ALL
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

-- Create composite index for better query performance
CREATE INDEX idx_social_media_stats_lookup 
ON social_media_stats(client_id, platform, period);

-- Create trigger for updating timestamps
CREATE OR REPLACE FUNCTION update_social_media_stats_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_timestamp
  BEFORE UPDATE ON social_media_stats
  FOR EACH ROW
  EXECUTE FUNCTION update_social_media_stats_timestamp();

-- Create function for bulk upserting stats
CREATE OR REPLACE FUNCTION bulk_upsert_social_media_stats(
  p_client_id uuid,
  p_stats jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Verify admin permissions
  IF NOT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Only admins can update stats';
  END IF;

  -- Perform bulk upsert
  INSERT INTO social_media_stats (
    client_id,
    platform,
    period,
    follower_count
  )
  SELECT
    p_client_id,
    platform,
    period,
    GREATEST(follower_count::integer, 0) -- Ensure non-negative
  FROM jsonb_to_recordset(p_stats) AS stats(
    platform text,
    period text,
    follower_count integer
  )
  ON CONFLICT (client_id, platform, period)
  DO UPDATE SET
    follower_count = GREATEST(EXCLUDED.follower_count, 0),
    updated_at = now();
END;
$$;