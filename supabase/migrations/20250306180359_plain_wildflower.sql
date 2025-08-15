/*
  # Fix Profile Policies with JWT Claims

  1. Changes
    - Remove all recursive policies
    - Use JWT claims for role verification
    - Add clear, non-recursive policies for all access patterns
    - Fix team member and editor access without recursion

  2. Security
    - Enable RLS on profiles table
    - Add policies for:
      - Admin full access using JWT claims
      - Self access for all users
      - Editor access to assigned clients
      - Team member access to assigned clients
*/

-- Drop all existing policies to start fresh
DROP POLICY IF EXISTS "admin_full_access" ON profiles;
DROP POLICY IF EXISTS "users_self_access" ON profiles;
DROP POLICY IF EXISTS "editor_client_access" ON profiles;
DROP POLICY IF EXISTS "team_member_client_access" ON profiles;
DROP POLICY IF EXISTS "users_self_access" ON profiles;
DROP POLICY IF EXISTS "team_member_client_access" ON profiles;

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Admin full access based on JWT claim
CREATE POLICY "admin_access_policy" ON profiles
  FOR ALL 
  TO authenticated
  USING (
    (current_setting('request.jwt.claims', true)::jsonb->>'role')::text = 'admin'
  )
  WITH CHECK (
    (current_setting('request.jwt.claims', true)::jsonb->>'role')::text = 'admin'
  );

-- Users can access their own profile
CREATE POLICY "self_access_policy" ON profiles
  FOR ALL 
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Editors can view assigned client profiles
CREATE POLICY "editor_view_policy" ON profiles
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
CREATE POLICY "team_member_view_policy" ON profiles
  FOR SELECT 
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM team_member_access
      WHERE team_member_access.team_member_id = auth.uid()
      AND team_member_access.client_id = profiles.id
      AND team_member_access.start_date <= CURRENT_TIMESTAMP
      AND (team_member_access.end_date IS NULL OR team_member_access.end_date > CURRENT_TIMESTAMP)
    )
  );