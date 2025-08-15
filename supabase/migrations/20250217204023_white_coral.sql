/*
  # Fix content calendar relationship with profiles

  1. Changes
    - Add foreign key relationship between content_calendar and profiles
    - Add index for better query performance
    - Update RLS policies to reflect the relationship

  2. Security
    - Maintain existing RLS policies
    - Ensure proper access control
*/

-- Add foreign key relationship if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 
    FROM information_schema.table_constraints 
    WHERE constraint_name = 'content_calendar_user_id_fkey'
  ) THEN
    ALTER TABLE content_calendar
    ADD CONSTRAINT content_calendar_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES profiles(id)
    ON DELETE CASCADE;
  END IF;
END $$;

-- Create index for better join performance
CREATE INDEX IF NOT EXISTS idx_content_calendar_user_id
ON content_calendar(user_id);

-- Update RLS policies to use the relationship
DROP POLICY IF EXISTS "Content calendar admin and team full access" ON content_calendar;
DROP POLICY IF EXISTS "Content calendar client view own" ON content_calendar;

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