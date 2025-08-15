/*
  # Fix Content Calendar Policies

  1. Changes
    - Drop existing policies that may be causing issues
    - Create new simplified policies for content access
    - Add proper role-based access control
    
  2. Security
    - Enable RLS on content_calendar table
    - Add policies for:
      - Admins can manage all content
      - Clients can manage their own content
      - Editors can view assigned client content
      - Team members can view assigned client content
*/

-- Drop existing policies
DROP POLICY IF EXISTS "admin_manage_all_content" ON content_calendar;
DROP POLICY IF EXISTS "clients_manage_own_content" ON content_calendar;
DROP POLICY IF EXISTS "editors_view_client_content" ON content_calendar;
DROP POLICY IF EXISTS "editors_view_enabled_calendars" ON content_calendar;
DROP POLICY IF EXISTS "team_member_view_calendar" ON content_calendar;

-- Enable RLS
ALTER TABLE content_calendar ENABLE ROW LEVEL SECURITY;

-- Admin policy - full access
CREATE POLICY "admin_manage_all_content" 
ON content_calendar
FOR ALL 
TO authenticated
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

-- Clients can manage their own content
CREATE POLICY "clients_manage_own_content" 
ON content_calendar
FOR ALL 
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Editors can view assigned client content
CREATE POLICY "editors_view_client_content" 
ON content_calendar
FOR SELECT 
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM editor_assignments
    WHERE editor_assignments.editor_id = auth.uid()
    AND editor_assignments.client_id = content_calendar.user_id
  )
);

-- Team members can view assigned client content
CREATE POLICY "team_member_view_calendar" 
ON content_calendar
FOR SELECT 
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = content_calendar.user_id
    AND team_member_access.start_date <= now()
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
  )
);