/*
  # Fix Team Member Access Policies

  1. Changes
    - Drop and recreate team member access policies
    - Fix infinite recursion in profiles policy
    - Simplify access control logic
    - Add proper role-based checks

  2. Security
    - Maintain proper access control
    - Prevent policy recursion
    - Keep existing functionality intact
*/

-- First drop all existing problematic policies to start fresh
DROP POLICY IF EXISTS "team_member_access_profiles" ON profiles;
DROP POLICY IF EXISTS "team_member_access_profiles_v2" ON profiles;
DROP POLICY IF EXISTS "team_member_access_profiles_v3" ON profiles;
DROP POLICY IF EXISTS "team_members_can_view_assigned_clients" ON profiles;
DROP POLICY IF EXISTS "team_member_access_content_calendar" ON content_calendar;
DROP POLICY IF EXISTS "team_member_access_content_ideas" ON content_ideas;
DROP POLICY IF EXISTS "team_member_access_onboarding" ON onboarding_responses;
DROP POLICY IF EXISTS "content_calendar_access_policy" ON content_calendar;
DROP POLICY IF EXISTS "content_ideas_access_policy" ON content_ideas;
DROP POLICY IF EXISTS "onboarding_responses_access_policy" ON onboarding_responses;

-- Create new non-recursive profiles policy
CREATE POLICY "team_member_profiles_access" ON profiles
FOR SELECT
TO authenticated
USING (
  -- Users can always view their own profile
  id = auth.uid()
  OR
  -- Team members can view assigned clients
  EXISTS (
    SELECT 1 
    FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = profiles.id
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
    AND team_member_access.start_date <= now()
  )
  OR
  -- Allow access to admin profiles without recursion
  EXISTS (
    SELECT 1
    FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  )
);

-- Content Calendar Access
CREATE POLICY "team_member_calendar_access" ON content_calendar
FOR ALL
TO authenticated
USING (
  -- Own content
  user_id = auth.uid()
  OR 
  -- Team member access
  EXISTS (
    SELECT 1 
    FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = content_calendar.user_id
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
    AND team_member_access.start_date <= now()
  )
  OR
  -- Admin access
  EXISTS (
    SELECT 1
    FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  )
);

-- Content Ideas Access
CREATE POLICY "team_member_ideas_access" ON content_ideas
FOR ALL
TO authenticated
USING (
  -- Own ideas
  user_id = auth.uid()
  OR 
  -- Team member access
  EXISTS (
    SELECT 1 
    FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = content_ideas.user_id
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
    AND team_member_access.start_date <= now()
  )
  OR
  -- Admin access
  EXISTS (
    SELECT 1
    FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  )
);

-- Onboarding Responses Access
CREATE POLICY "team_member_onboarding_access" ON onboarding_responses
FOR ALL
TO authenticated
USING (
  -- Own responses
  user_id = auth.uid()
  OR 
  -- Team member access
  EXISTS (
    SELECT 1 
    FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = onboarding_responses.user_id
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
    AND team_member_access.start_date <= now()
  )
  OR
  -- Admin access
  EXISTS (
    SELECT 1
    FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  )
);