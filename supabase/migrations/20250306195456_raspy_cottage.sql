/*
  # Fix Admin Calendar Permissions

  1. Changes
    - Drop all existing calendar policies
    - Create new policies that give admins full access
    - Add policies for other roles with appropriate restrictions
    
  2. Security
    - Enable RLS
    - Ensure admins can manage all calendars
    - Maintain existing access for other roles
*/

-- Drop all existing policies for clean slate
DROP POLICY IF EXISTS "admin_access_all" ON content_calendar;
DROP POLICY IF EXISTS "admin_access_all_content" ON content_calendar;
DROP POLICY IF EXISTS "admins_manage_calendar" ON content_calendar;
DROP POLICY IF EXISTS "admins_manage_calendar_content" ON content_calendar;
DROP POLICY IF EXISTS "clients_access_own_content" ON content_calendar;
DROP POLICY IF EXISTS "editors_access_enabled_clients" ON content_calendar;

-- Enable RLS
ALTER TABLE content_calendar ENABLE ROW LEVEL SECURITY;

-- Admin super policy - full access to everything
CREATE POLICY "admin_full_access"
ON content_calendar
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'::user_role
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'::user_role
  )
);

-- Clients can access their own content
CREATE POLICY "clients_access_own_content"
ON content_calendar
FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Editors can access enabled clients' content
CREATE POLICY "editors_access_enabled_clients"
ON content_calendar
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'editor'::user_role
    AND EXISTS (
      SELECT 1 FROM profiles client
      WHERE client.id = content_calendar.user_id
      AND client.footage_upload_enabled = true
    )
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'editor'::user_role
    AND EXISTS (
      SELECT 1 FROM profiles client
      WHERE client.id = content_calendar.user_id
      AND client.footage_upload_enabled = true
    )
  )
);