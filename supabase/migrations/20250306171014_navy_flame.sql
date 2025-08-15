/*
  # Team Member Access Policies

  1. Changes
    - Drop existing policies that will be replaced
    - Create new policies for content access
    - Add team member and editor access policies

  2. Security
    - Enable RLS for affected tables
    - Add policies for authenticated users
    - Restrict access based on team member and editor assignments

  3. Access Levels
    - Team members can view assigned client content
    - Editors can view assigned client content
    - Admins retain full access
*/

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "content_calendar_access_policy" ON content_calendar;
DROP POLICY IF EXISTS "content_ideas_access_policy" ON content_ideas;
DROP POLICY IF EXISTS "onboarding_responses_access_policy" ON onboarding_responses;
DROP POLICY IF EXISTS "team_member_view_access" ON team_member_access;
DROP POLICY IF EXISTS "admin_manage_team_member_access" ON team_member_access;

-- Update content calendar policies
CREATE POLICY "content_calendar_access_policy"
  ON content_calendar
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1
      FROM team_member_access
      WHERE team_member_access.team_member_id = auth.uid()
      AND team_member_access.client_id = content_calendar.user_id
      AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
      AND team_member_access.start_date <= now()
    ) OR
    EXISTS (
      SELECT 1
      FROM editor_assignments
      WHERE editor_assignments.editor_id = auth.uid()
      AND editor_assignments.client_id = content_calendar.user_id
    ) OR
    EXISTS (
      SELECT 1
      FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Add policy for content ideas
CREATE POLICY "content_ideas_access_policy"
  ON content_ideas
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1
      FROM team_member_access
      WHERE team_member_access.team_member_id = auth.uid()
      AND team_member_access.client_id = content_ideas.user_id
      AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
      AND team_member_access.start_date <= now()
    ) OR
    EXISTS (
      SELECT 1
      FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Add policy for onboarding responses
CREATE POLICY "onboarding_responses_access_policy"
  ON onboarding_responses
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1
      FROM team_member_access
      WHERE team_member_access.team_member_id = auth.uid()
      AND team_member_access.client_id = onboarding_responses.user_id
      AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
      AND team_member_access.start_date <= now()
    ) OR
    EXISTS (
      SELECT 1
      FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Add policy for team member access table
CREATE POLICY "team_member_view_access"
  ON team_member_access
  FOR SELECT
  TO authenticated
  USING (
    team_member_id = auth.uid()
  );

-- Add policy for admin management of team member access
CREATE POLICY "admin_manage_team_member_access"
  ON team_member_access
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );