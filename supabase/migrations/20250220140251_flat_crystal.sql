-- Drop existing foreign key if it exists
ALTER TABLE content_calendar
DROP CONSTRAINT IF EXISTS content_calendar_user_id_fkey CASCADE;

-- Drop existing indexes to avoid conflicts
DROP INDEX IF EXISTS idx_content_calendar_user_id;
DROP INDEX IF EXISTS idx_content_calendar_milestone;
DROP INDEX IF EXISTS idx_content_calendar_date_milestone;

-- Add foreign key relationship with explicit reference
ALTER TABLE content_calendar
ADD CONSTRAINT content_calendar_user_id_fkey
FOREIGN KEY (user_id) REFERENCES profiles(id)
ON DELETE CASCADE;

-- Create indexes for better performance
CREATE INDEX idx_content_calendar_user_id
ON content_calendar(user_id);

CREATE INDEX idx_content_calendar_milestone
ON content_calendar(milestone_type)
WHERE milestone_type IS NOT NULL;

CREATE INDEX idx_content_calendar_date_milestone
ON content_calendar(date, milestone_type)
WHERE milestone_type IS NOT NULL;

-- Drop existing policies
DROP POLICY IF EXISTS "Content calendar admin full access" ON content_calendar;
DROP POLICY IF EXISTS "Content calendar user view own" ON content_calendar;
DROP POLICY IF EXISTS "Content calendar admin and team full access" ON content_calendar;
DROP POLICY IF EXISTS "Content calendar client view own" ON content_calendar;

-- Create new policies
CREATE POLICY "Content calendar admin full access"
  ON content_calendar FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Content calendar user view own"
  ON content_calendar FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Ensure the relationship is properly registered in PostgREST
SELECT pg_notify('pgrst', 'reload schema');

-- Verify the relationship exists
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.table_constraints
    WHERE constraint_name = 'content_calendar_user_id_fkey'
  ) THEN
    RAISE EXCEPTION 'Foreign key relationship not created successfully';
  END IF;
END $$;