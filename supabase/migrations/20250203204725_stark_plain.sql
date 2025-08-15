-- Drop existing policy if it exists
DROP POLICY IF EXISTS "Allow performance updates" ON content_calendar;

-- Add platform-specific performance columns
ALTER TABLE content_calendar
ADD COLUMN IF NOT EXISTS instagram_performance text CHECK (
  instagram_performance IS NULL OR 
  instagram_performance IN ('below_average', 'average', 'above_average', 'viral')
),
ADD COLUMN IF NOT EXISTS tiktok_performance text CHECK (
  tiktok_performance IS NULL OR 
  tiktok_performance IN ('below_average', 'average', 'above_average', 'viral')
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_content_calendar_instagram_performance 
ON content_calendar(instagram_performance);

CREATE INDEX IF NOT EXISTS idx_content_calendar_tiktok_performance 
ON content_calendar(tiktok_performance);

-- Create new RLS policy
CREATE POLICY "Allow performance updates"
  ON content_calendar
  FOR UPDATE
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );