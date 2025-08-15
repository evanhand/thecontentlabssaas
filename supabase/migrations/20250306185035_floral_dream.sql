/*
  # Add team member access policies

  1. Changes
    - Drop existing team member policies to avoid conflicts
    - Add RLS policy for team members to view content calendar entries
    - Add RLS policy for team members to view client profiles
    - Add RLS policy for team members to view onboarding responses
    - Add RLS policy for team members to view content ideas

  2. Security
    - Team members can only view content for clients they have access to
    - Access is time-bound based on start_date and end_date
    - Maintains existing admin and client access policies
*/

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "team_member_view_calendar" ON content_calendar;
DROP POLICY IF EXISTS "team_member_view_profiles" ON profiles;
DROP POLICY IF EXISTS "team_member_view_onboarding" ON onboarding_responses;
DROP POLICY IF EXISTS "team_member_view_ideas" ON content_ideas;

-- Add team member access policy for content calendar
CREATE POLICY "team_member_view_calendar" ON content_calendar
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM team_member_access
      WHERE team_member_id = auth.uid()
        AND client_id = content_calendar.user_id
        AND start_date <= now()
        AND (end_date IS NULL OR end_date > now())
    ) OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Add team member access policy for profiles
CREATE POLICY "team_member_view_profiles" ON profiles
  FOR SELECT
  TO authenticated
  USING (
    id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM team_member_access
      WHERE team_member_id = auth.uid()
        AND client_id = profiles.id
        AND start_date <= now()
        AND (end_date IS NULL OR end_date > now())
    ) OR
    EXISTS (
      SELECT 1 FROM profiles p2
      WHERE p2.id = auth.uid() AND p2.role = 'admin'
    )
  );

-- Add team member access policy for onboarding responses
CREATE POLICY "team_member_view_onboarding" ON onboarding_responses
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM team_member_access
      WHERE team_member_id = auth.uid()
        AND client_id = onboarding_responses.user_id
        AND start_date <= now()
        AND (end_date IS NULL OR end_date > now())
    ) OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Add team member access policy for content ideas
CREATE POLICY "team_member_view_ideas" ON content_ideas
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM team_member_access
      WHERE team_member_id = auth.uid()
        AND client_id = content_ideas.user_id
        AND start_date <= now()
        AND (end_date IS NULL OR end_date > now())
    ) OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );