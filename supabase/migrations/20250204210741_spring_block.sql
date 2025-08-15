/*
  # Update social media stats permissions

  1. Changes
    - Add RLS policy to allow clients to update their own stats
    - Update bulk_upsert_social_media_stats function to work for both admins and clients
    - Add validation to ensure users can only update their own stats

  2. Security
    - Clients can only update their own stats
    - Admins retain ability to update any client's stats
*/

-- Drop existing function
DROP FUNCTION IF EXISTS bulk_upsert_social_media_stats(uuid, jsonb);

-- Create updated function that works for both admins and clients
CREATE OR REPLACE FUNCTION bulk_upsert_social_media_stats(
  p_client_id uuid,
  p_stats jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Verify permissions (must be admin or the owner of the stats)
  IF NOT (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    ) OR
    auth.uid() = p_client_id
  ) THEN
    RAISE EXCEPTION 'Not authorized to update these stats';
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

-- Add policy for clients to update their own stats
CREATE POLICY "Users can update their own stats"
  ON social_media_stats
  FOR UPDATE
  TO authenticated
  USING (client_id = auth.uid())
  WITH CHECK (client_id = auth.uid());

-- Add policy for clients to insert their own stats
CREATE POLICY "Users can insert their own stats"
  ON social_media_stats
  FOR INSERT
  TO authenticated
  WITH CHECK (
    client_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );