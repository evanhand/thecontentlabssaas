/*
  # Fix RLS policies to use auth.users

  1. Changes
    - Update RLS policies to check auth.users instead of profiles to avoid infinite recursion
    - Maintain same access control logic but with correct table references
    - Fix team member access policies

  2. Security
    - Maintains existing security model but fixes implementation
    - Ensures proper access control without recursion
*/

-- Drop existing policies to recreate them
DROP POLICY IF EXISTS "team_member_view_calendar" ON content_calendar;
DROP POLICY IF EXISTS "team_member_view_profiles" ON profiles;
DROP POLICY IF EXISTS "team_member_view_onboarding" ON onboarding_responses;
DROP POLICY IF EXISTS "team_member_view_ideas" ON content_ideas;

-- Recreate policies using auth.users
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
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
        AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
    )
  );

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
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
        AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
    )
  );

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
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
        AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
    )
  );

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
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
        AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
    )
  );