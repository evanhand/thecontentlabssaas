/*
  # Add team member calendar access policy

  1. Changes
    - Adds a policy allowing team members to view content calendars for their assigned clients
    - Preserves existing access for admins and content owners
  
  2. Security
    - Team members can only view calendars for clients they are assigned to
    - Maintains existing admin and owner access
*/

-- Drop existing policy if it exists
DROP POLICY IF EXISTS "team_member_view_calendar" ON content_calendar;

-- Create new policy for team member calendar access
CREATE POLICY "team_member_view_calendar"
ON content_calendar
FOR SELECT
TO authenticated
USING (
  user_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = content_calendar.user_id
  ) OR
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);