/*
  # Fix Team Member Access Policies

  1. Changes
    - Drop all existing team member access policies
    - Create new unified access policies for each table
    - Ensure proper access control for team members
    - Fix policy conflicts and duplicates

  2. Security
    - Maintain proper RLS
    - Ensure team members can only access assigned clients' data
    - Keep existing admin and client access intact
*/

-- Drop all existing team member related policies to avoid conflicts
DO $$ 
BEGIN
  -- Content Calendar
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'team_member_content_viewer_policy' AND tablename = 'content_calendar') THEN
    DROP POLICY IF EXISTS "team_member_content_viewer_policy" ON content_calendar;
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'team_member_content_editor_policy' AND tablename = 'content_calendar') THEN
    DROP POLICY IF EXISTS "team_member_content_editor_policy" ON content_calendar;
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'content_calendar_access_policy' AND tablename = 'content_calendar') THEN
    DROP POLICY IF EXISTS "content_calendar_access_policy" ON content_calendar;
  END IF;

  -- Content Ideas
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'team_member_ideas_viewer_policy' AND tablename = 'content_ideas') THEN
    DROP POLICY IF EXISTS "team_member_ideas_viewer_policy" ON content_ideas;
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'team_member_ideas_editor_policy' AND tablename = 'content_ideas') THEN
    DROP POLICY IF EXISTS "team_member_ideas_editor_policy" ON content_ideas;
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'content_ideas_access_policy' AND tablename = 'content_ideas') THEN
    DROP POLICY IF EXISTS "content_ideas_access_policy" ON content_ideas;
  END IF;

  -- Onboarding Responses
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'team_member_onboarding_viewer_policy' AND tablename = 'onboarding_responses') THEN
    DROP POLICY IF EXISTS "team_member_onboarding_viewer_policy" ON onboarding_responses;
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'team_member_onboarding_editor_policy' AND tablename = 'onboarding_responses') THEN
    DROP POLICY IF EXISTS "team_member_onboarding_editor_policy" ON onboarding_responses;
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'onboarding_responses_access_policy' AND tablename = 'onboarding_responses') THEN
    DROP POLICY IF EXISTS "onboarding_responses_access_policy" ON onboarding_responses;
  END IF;

  -- Profiles
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'team_members_can_view_assigned_clients' AND tablename = 'profiles') THEN
    DROP POLICY IF EXISTS "team_members_can_view_assigned_clients" ON profiles;
  END IF;
END $$;

-- Create new unified access policies
CREATE POLICY "team_member_access_content_calendar" ON content_calendar
FOR ALL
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
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

CREATE POLICY "team_member_access_content_ideas" ON content_ideas
FOR ALL
TO authenticated
USING (
  user_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = content_ideas.user_id
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
    AND team_member_access.start_date <= now()
  ) OR
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

CREATE POLICY "team_member_access_onboarding" ON onboarding_responses
FOR ALL
TO authenticated
USING (
  user_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = onboarding_responses.user_id
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
    AND team_member_access.start_date <= now()
  ) OR
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

CREATE POLICY "team_member_access_profiles" ON profiles
FOR SELECT
TO authenticated
USING (
  id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = profiles.id
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
    AND team_member_access.start_date <= now()
  ) OR
  role = 'admin' OR
  EXISTS (
    SELECT 1 FROM profiles p2
    WHERE p2.id = auth.uid()
    AND p2.role = 'admin'
  )
);