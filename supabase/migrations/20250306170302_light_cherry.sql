/*
  # Fix team member access policies

  1. Changes
    - Drop existing conflicting policies
    - Create new RLS policies for team member access
    - Update content calendar access policies
    - Add proper access control for team members

  2. Security
    - Ensure proper RLS for team member access
    - Add granular access control based on access level
    - Maintain admin full access
*/

-- Drop existing policies first
DROP POLICY IF EXISTS "team_member_editor_policy" ON content_calendar;
DROP POLICY IF EXISTS "team_member_viewer_policy" ON content_calendar;
DROP POLICY IF EXISTS "Content calendar access control" ON content_calendar;
DROP POLICY IF EXISTS "content_calendar_access_policy" ON content_calendar;

-- Drop team member access policies
DROP POLICY IF EXISTS "Admins can manage team member access" ON team_member_access;
DROP POLICY IF EXISTS "Team members can view their own access" ON team_member_access;
DROP POLICY IF EXISTS "admin_manage_team_member_access" ON team_member_access;
DROP POLICY IF EXISTS "view_own_team_member_access" ON team_member_access;

-- Create new team member access policies
CREATE POLICY "admin_manage_team_member_access"
  ON team_member_access
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "team_member_view_access"
  ON team_member_access
  FOR SELECT
  TO authenticated
  USING (team_member_id = auth.uid());

-- Create new content calendar policies
CREATE POLICY "content_calendar_access_policy"
  ON content_calendar
  FOR SELECT 
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM team_member_access
      WHERE team_member_access.team_member_id = auth.uid()
      AND team_member_access.client_id = content_calendar.user_id
      AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
      AND team_member_access.start_date <= now()
    ) OR
    EXISTS (
      SELECT 1 FROM editor_assignments
      WHERE editor_assignments.editor_id = auth.uid()
      AND editor_assignments.client_id = content_calendar.user_id
    ) OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Add new policy for team member editors
CREATE POLICY "team_member_content_editor_policy"
  ON content_calendar
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM team_member_access
      WHERE team_member_access.team_member_id = auth.uid()
      AND team_member_access.client_id = content_calendar.user_id
      AND team_member_access.access_level = 'editor'
      AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
      AND team_member_access.start_date <= now()
    )
  );

-- Add new policy for team member viewers
CREATE POLICY "team_member_content_viewer_policy"
  ON content_calendar
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM team_member_access
      WHERE team_member_access.team_member_id = auth.uid()
      AND team_member_access.client_id = content_calendar.user_id
      AND team_member_access.access_level = 'viewer'
      AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
      AND team_member_access.start_date <= now()
    )
  );