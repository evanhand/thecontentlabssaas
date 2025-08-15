/*
  # Fix Authentication and Profile Access

  1. Changes
    - Remove recursive policies
    - Simplify profile access control
    - Use auth.uid() directly for user checks
    - Add proper admin access via metadata

  2. Security
    - Maintains data security
    - Prevents infinite recursion
    - Ensures proper access control
*/

-- Drop existing policies to start fresh
DROP POLICY IF EXISTS "profiles_read_access" ON profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
DROP POLICY IF EXISTS "profiles_admin_access" ON profiles;
DROP POLICY IF EXISTS "profiles_team_member_access" ON profiles;

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Base profile access - allow authenticated users to read profiles
CREATE POLICY "profiles_read_access" ON profiles
  FOR SELECT
  TO authenticated
  USING (true);

-- Allow users to update their own profile
CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Admin access based on metadata
CREATE POLICY "profiles_admin_access" ON profiles
  FOR ALL
  TO authenticated
  USING (
    (auth.jwt() ->> 'role')::text = 'admin'
  )
  WITH CHECK (
    (auth.jwt() ->> 'role')::text = 'admin'
  );

-- Team member access
CREATE POLICY "profiles_team_member_access" ON profiles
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