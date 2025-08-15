-- Add trigger to validate follower counts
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

-- Create trigger for follower count validation
DROP TRIGGER IF EXISTS validate_follower_count_trigger ON social_media_stats;
CREATE TRIGGER validate_follower_count_trigger
  BEFORE INSERT OR UPDATE ON social_media_stats
  FOR EACH ROW
  EXECUTE FUNCTION validate_follower_count();

-- Add explicit admin update policy
CREATE POLICY "Admins can update any stats"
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

-- Create function to bulk upsert stats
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
    (jsonb_each_text(stat->'periods')).key,
    period.key,
    COALESCE((period.value)::int, 0)
  FROM jsonb_array_elements(p_stats) stat
  CROSS JOIN jsonb_each_text(stat->'periods') period
  ON CONFLICT (client_id, platform, period)
  DO UPDATE SET
    follower_count = EXCLUDED.follower_count,
    updated_at = now();
END;
$$;