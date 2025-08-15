/*
  # Fix content calendar and profiles relationship

  1. Changes
    - Ensure foreign key relationship exists between content_calendar and profiles
    - Add proper indexes for performance
    - Update RLS policies to reflect the relationship

  2. Security
    - Maintain existing RLS policies
    - Ensure proper access control
*/

-- Drop existing foreign key if it exists
ALTER TABLE content_calendar
DROP CONSTRAINT IF EXISTS content_calendar_user_id_fkey;

-- Add foreign key relationship
ALTER TABLE content_calendar
ADD CONSTRAINT content_calendar_user_id_fkey
FOREIGN KEY (user_id) REFERENCES profiles(id)
ON DELETE CASCADE;

-- Create index for better join performance if it doesn't exist
CREATE INDEX IF NOT EXISTS idx_content_calendar_user_id
ON content_calendar(user_id);

-- Create index for milestone queries
CREATE INDEX IF NOT EXISTS idx_content_calendar_milestone
ON content_calendar(milestone_type)
WHERE milestone_type IS NOT NULL;

-- Create composite index for date range queries with milestones
CREATE INDEX IF NOT EXISTS idx_content_calendar_date_milestone
ON content_calendar(date, milestone_type)
WHERE milestone_type IS NOT NULL;

-- Update RLS policies
DROP POLICY IF EXISTS "Content calendar admin full access" ON content_calendar;
DROP POLICY IF EXISTS "Content calendar user view own" ON content_calendar;

-- Re-create policies with proper relationship checks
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