/*
  # Update team member access policy

  1. Changes
    - Remove date restrictions from team member access policy
    - Simplify policy to only check if team member is assigned to client
  
  2. Security
    - Team members can view content for any client they are assigned to
    - No date restrictions - access is permanent once assigned
    - Maintains existing RLS
*/

-- Update the content calendar policy for team members
DROP POLICY IF EXISTS "team_member_view_calendar" ON content_calendar;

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