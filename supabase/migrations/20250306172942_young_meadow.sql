/*
  # Simplify Team Member Calendar Access

  1. Changes
    - Drop existing complex policies
    - Create simple policy for team members to view assigned clients' calendars
    - Keep admin access via JWT metadata

  2. Security
    - Enable RLS
    - Maintain proper access control
    - Prevent policy recursion
*/

-- Drop existing problematic policies
DROP POLICY IF EXISTS "team_member_content_calendar" ON content_calendar;
DROP POLICY IF EXISTS "team_member_access_content_calendar" ON content_calendar;
DROP POLICY IF EXISTS "content_calendar_access_policy" ON content_calendar;
DROP POLICY IF EXISTS "team_member_calendar_access" ON content_calendar;

-- Simple calendar access policy
CREATE POLICY "team_member_view_calendar" ON content_calendar
FOR SELECT
TO authenticated
USING (
  -- Users can view their own content
  user_id = auth.uid()
  OR 
  -- Team members can view assigned clients' content
  EXISTS (
    SELECT 1 
    FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = content_calendar.user_id
    AND team_member_access.start_date <= now()
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
  )
  OR
  -- Admin access via JWT metadata
  (auth.jwt() ->> 'role')::text = 'admin'
);