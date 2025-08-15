/*
  # Fix Client Access Permissions
  
  1. Changes
    - Add proper client access policies
    - Ensure clients can view their own content
    - Maintain existing admin/editor access
    
  2. Security
    - Row-level security for proper data isolation
    - Maintain role-based access control
*/

-- Temporarily disable RLS
ALTER TABLE content_calendar DISABLE ROW LEVEL SECURITY;
ALTER TABLE content_ideas DISABLE ROW LEVEL SECURITY;
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- Drop existing content calendar policies
DROP POLICY IF EXISTS "users_own_calendar" ON content_calendar;
DROP POLICY IF EXISTS "admin_manage_calendar" ON content_calendar;
DROP POLICY IF EXISTS "editors_view_enabled_calendars" ON content_calendar;

-- Create new content calendar policies
CREATE POLICY "users_own_calendar" ON content_calendar
FOR ALL TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "admin_manage_calendar" ON content_calendar
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

CREATE POLICY "editors_view_enabled_calendars" ON content_calendar
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'editor'
    AND EXISTS (
      SELECT 1 FROM profiles client
      WHERE client.id = content_calendar.user_id
      AND client.footage_upload_enabled = true
    )
  )
);

-- Drop existing content ideas policies
DROP POLICY IF EXISTS "users_own_ideas" ON content_ideas;
DROP POLICY IF EXISTS "admin_manage_ideas" ON content_ideas;
DROP POLICY IF EXISTS "editors_view_enabled_ideas" ON content_ideas;

-- Create new content ideas policies
CREATE POLICY "users_own_ideas" ON content_ideas
FOR ALL TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "admin_manage_ideas" ON content_ideas
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

CREATE POLICY "editors_view_enabled_ideas" ON content_ideas
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'editor'
    AND EXISTS (
      SELECT 1 FROM profiles client
      WHERE client.id = content_ideas.user_id
      AND client.footage_upload_enabled = true
    )
  )
);

-- Re-enable RLS
ALTER TABLE content_calendar ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;