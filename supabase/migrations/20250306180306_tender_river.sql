/*
  # Fix Profile Policies and Role Verification

  1. Changes
    - Remove recursive policies that were causing infinite loops
    - Simplify role verification using auth.jwt()
    - Add clear policies for profile access based on roles
    - Fix team member and editor access policies

  2. Security
    - Enable RLS on profiles table
    - Add policies for:
      - Admin full access
      - Users can view/edit their own profiles
      - Team members can view assigned client profiles
      - Editors can view assigned client profiles
*/

-- Drop existing policies to start fresh
DROP POLICY IF EXISTS "admin_full_access" ON profiles;
DROP POLICY IF EXISTS "users_self_access" ON profiles;
DROP POLICY IF EXISTS "editor_client_access" ON profiles;
DROP POLICY IF EXISTS "team_member_client_access" ON profiles;

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Admin full access policy
CREATE POLICY "admin_full_access" ON profiles
  FOR ALL
  TO authenticated
  USING (auth.jwt() ->> 'role' = 'admin')
  WITH CHECK (auth.jwt() ->> 'role' = 'admin');

-- Users can view and edit their own profiles
CREATE POLICY "users_self_access" ON profiles
  FOR ALL
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Editors can view assigned client profiles
CREATE POLICY "editor_client_access" ON profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM editor_assignments
      WHERE editor_assignments.editor_id = auth.uid()
      AND editor_assignments.client_id = profiles.id
    )
  );

-- Team members can view assigned client profiles
CREATE POLICY "team_member_client_access" ON profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM team_member_access
      WHERE team_member_access.team_member_id = auth.uid()
      AND team_member_access.client_id = profiles.id
      AND team_member_access.start_date <= now()
      AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
    )
  );