/*
  # Fix Social Media Stats Policies and Functions
  
  1. Changes
    - Drop and recreate policies safely
    - Add validation function and trigger
    - Add bulk upsert function
    
  2. Security
    - Maintain existing RLS policies
    - Add proper error handling
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Admins can manage all stats" ON social_media_stats;
DROP POLICY IF EXISTS "Users can view their own stats" ON social_media_stats;

-- Create policies
CREATE POLICY "Admins can manage all stats"
  ON social_media_stats
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Users can view their own stats"
  ON social_media_stats
  FOR SELECT
  TO authenticated
  USING (client_id = auth.uid());

-- Create validation function
CREATE OR REPLACE FUNCTION validate_follower_count()
RETURNS TRIGGER AS $$
BEGIN
  -- Ensure follower count is non-negative
  IF NEW.follower_count < 0 THEN
    NEW.follower_count = 0;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS validate_follower_count_trigger ON social_media_stats;

-- Create trigger
CREATE TRIGGER validate_follower_count_trigger
  BEFORE INSERT OR UPDATE ON social_media_stats
  FOR EACH ROW
  EXECUTE FUNCTION validate_follower_count();

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_social_media_stats_client ON social_media_stats(client_id);
CREATE INDEX IF NOT EXISTS idx_social_media_stats_platform ON social_media_stats(platform);
CREATE INDEX IF NOT EXISTS idx_social_media_stats_period ON social_media_stats(period);

-- Create bulk upsert function
CREATE OR REPLACE FUNCTION upsert_social_media_stats(
  p_client_id uuid,
  p_stats jsonb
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
    RAISE EXCEPTION 'Only admins can update stats';
  END IF;

  -- Perform the upsert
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