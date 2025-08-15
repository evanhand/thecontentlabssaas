-- Add performance column to content_calendar
ALTER TABLE content_calendar
ADD COLUMN IF NOT EXISTS performance text CHECK (
  performance IN ('below_average', 'average', 'above_average', 'viral')
);

-- Create index for performance column
CREATE INDEX IF NOT EXISTS idx_content_calendar_performance 
ON content_calendar(performance);

-- Drop existing policy if it exists
DROP POLICY IF EXISTS "Allow performance updates for published content" ON content_calendar;

-- Create new policy
CREATE POLICY "Allow performance updates for published content"
  ON content_calendar
  FOR UPDATE
  TO authenticated
  USING (
    status = 'published' AND
    (
      user_id = auth.uid() OR
      EXISTS (
        SELECT 1 FROM profiles
        WHERE id = auth.uid() AND role = 'admin'
      )
    )
  )
  WITH CHECK (
    status = 'published' AND
    (
      user_id = auth.uid() OR
      EXISTS (
        SELECT 1 FROM profiles
        WHERE id = auth.uid() AND role = 'admin'
      )
    )
  );