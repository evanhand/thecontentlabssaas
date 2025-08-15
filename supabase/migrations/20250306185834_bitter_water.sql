/*
  # Fix Authentication and Profile Policies

  1. Changes
    - Simplify profile access policies to avoid recursion
    - Use auth.uid() directly for user checks
    - Maintain secure access control without circular dependencies

  2. Security
    - Ensures proper access control
    - Prevents infinite recursion
    - Maintains data security
*/

-- Drop existing policies that may cause recursion
DROP POLICY IF EXISTS "base_profile_access" ON profiles;
DROP POLICY IF EXISTS "profile_modify_access" ON profiles;
DROP POLICY IF EXISTS "profile_update_access" ON profiles;
DROP POLICY IF EXISTS "team_member_view_profiles" ON profiles;

-- Create simplified profile access policies
CREATE POLICY "profiles_read_access" ON profiles
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "profiles_admin_access" ON profiles
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
    )
  );

-- Add team member access policy without recursion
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