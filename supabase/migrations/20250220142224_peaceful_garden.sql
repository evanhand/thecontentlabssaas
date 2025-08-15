-- Drop milestone-related objects
DROP TABLE IF EXISTS milestone_notifications CASCADE;
DROP FUNCTION IF EXISTS check_upcoming_milestones() CASCADE;
DROP FUNCTION IF EXISTS handle_milestone_notification() CASCADE;

-- Remove milestone_type column from content_calendar
ALTER TABLE content_calendar 
DROP COLUMN IF EXISTS milestone_type;

-- Drop milestone-related indexes
DROP INDEX IF EXISTS idx_content_calendar_milestone;
DROP INDEX IF EXISTS idx_content_calendar_date_milestone;

-- Clean up all existing constraints and indexes
ALTER TABLE content_calendar DROP CONSTRAINT IF EXISTS content_calendar_user_id_fkey CASCADE;
DROP INDEX IF EXISTS idx_content_calendar_user_id;
DROP INDEX IF EXISTS content_calendar_user_id_idx;
DROP INDEX IF EXISTS content_calendar_user_id_idx_new;
DROP INDEX IF EXISTS content_calendar_user_id_idx_20250220;

-- Ensure content_calendar table is in public schema
ALTER TABLE content_calendar SET SCHEMA public;

-- Make sure user_id is not null
ALTER TABLE content_calendar ALTER COLUMN user_id SET NOT NULL;

-- Add the foreign key constraint with explicit schema references
ALTER TABLE public.content_calendar
ADD CONSTRAINT content_calendar_user_id_fkey
FOREIGN KEY (user_id) REFERENCES public.profiles(id)
ON DELETE CASCADE;

-- Create index for the foreign key with a unique name
CREATE INDEX content_calendar_user_id_idx_new_20250220
ON public.content_calendar(user_id);

-- Drop existing policies
DROP POLICY IF EXISTS "Content calendar admin full access" ON content_calendar;
DROP POLICY IF EXISTS "Content calendar user view own" ON content_calendar;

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

-- Force PostgREST to reload its schema cache
NOTIFY pgrst, 'reload schema';