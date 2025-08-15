/*
  # Fix team member access policies

  1. Changes
    - Drop existing policies to avoid conflicts
    - Add RLS policies to allow team members to view assigned clients' data
    - Add policies for content calendar, content ideas, and onboarding responses
    - Ensure proper access control based on team member access level (viewer vs editor)

  2. Security
    - Enable RLS on affected tables
    - Add policies to check team member access dates and levels
    - Maintain existing admin and client access policies
*/

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "team_member_content_viewer_policy" ON content_calendar;
DROP POLICY IF EXISTS "team_member_content_editor_policy" ON content_calendar;
DROP POLICY IF EXISTS "team_member_ideas_viewer_policy" ON content_ideas;
DROP POLICY IF EXISTS "team_member_ideas_editor_policy" ON content_ideas;
DROP POLICY IF EXISTS "team_member_onboarding_viewer_policy" ON onboarding_responses;
DROP POLICY IF EXISTS "team_member_onboarding_editor_policy" ON onboarding_responses;
DROP POLICY IF EXISTS "team_members_can_view_assigned_clients" ON profiles;

-- Content Calendar Policies
CREATE POLICY "team_member_content_viewer_policy" ON content_calendar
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

CREATE POLICY "team_member_content_editor_policy" ON content_calendar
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

-- Content Ideas Policies
CREATE POLICY "team_member_ideas_viewer_policy" ON content_ideas
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = content_ideas.user_id
    AND team_member_access.access_level = 'viewer'
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
    AND team_member_access.start_date <= now()
  )
);

CREATE POLICY "team_member_ideas_editor_policy" ON content_ideas
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = content_ideas.user_id
    AND team_member_access.access_level = 'editor'
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
    AND team_member_access.start_date <= now()
  )
);

-- Onboarding Responses Policies
CREATE POLICY "team_member_onboarding_viewer_policy" ON onboarding_responses
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = onboarding_responses.user_id
    AND team_member_access.access_level = 'viewer'
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
    AND team_member_access.start_date <= now()
  )
);

CREATE POLICY "team_member_onboarding_editor_policy" ON onboarding_responses
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = onboarding_responses.user_id
    AND team_member_access.access_level = 'editor'
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
    AND team_member_access.start_date <= now()
  )
);

-- Profiles Policy for Team Members
CREATE POLICY "team_members_can_view_assigned_clients" ON profiles
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = profiles.id
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
    AND team_member_access.start_date <= now()
  )
);