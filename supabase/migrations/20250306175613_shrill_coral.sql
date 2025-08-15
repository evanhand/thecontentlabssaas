/*
  # Fix profiles policies to prevent infinite recursion

  1. Changes
    - Simplify admin policy to use metadata check
    - Update editor and team member policies to avoid circular references
    - Add explicit policies for self-access
    - Remove redundant conditions

  2. Security
    - Maintain RLS protection
    - Ensure proper access control
*/

-- Drop existing policies to start fresh
DROP POLICY IF EXISTS "admin_full_access" ON profiles;
DROP POLICY IF EXISTS "editor_client_access" ON profiles;
DROP POLICY IF EXISTS "team_member_client_access" ON profiles;
DROP POLICY IF EXISTS "users_self_access" ON profiles;

-- Create admin policy using metadata check
CREATE POLICY "admin_full_access" ON profiles
  FOR ALL 
  TO authenticated 
  USING ((auth.jwt()->>'role')::text = 'admin');

-- Create editor access policy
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

-- Create team member access policy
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

-- Create self-access policy
CREATE POLICY "users_self_access" ON profiles
  FOR ALL 
  TO authenticated 
  USING (auth.uid() = id);