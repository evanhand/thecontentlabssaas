/*
  # Fix RLS policies to avoid recursion

  1. Changes
    - Update RLS policies to use auth.uid() directly instead of checking profiles
    - Fix team member access policies to avoid recursion
    - Maintain same access control logic but with correct implementation

  2. Security
    - Maintains existing security model but fixes implementation
    - Ensures proper access control without recursion
*/

-- Drop existing policies that are causing recursion
DROP POLICY IF EXISTS "base_profile_access" ON profiles;
DROP POLICY IF EXISTS "profile_modify_access" ON profiles;
DROP POLICY IF EXISTS "profile_update_access" ON profiles;
DROP POLICY IF EXISTS "team_member_view_profiles" ON profiles;

-- Recreate policies using auth.uid() directly
CREATE POLICY "base_profile_access" ON profiles
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "profile_modify_access" ON profiles
  FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  ));

CREATE POLICY "profile_update_access" ON profiles
  FOR UPDATE
  TO authenticated
  USING (
    id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
    )
  )
  WITH CHECK (
    id = auth.uid() OR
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
      WHERE team_member_access.team_member_id = auth.uid()
        AND team_member_access.client_id = profiles.id
        AND team_member_access.start_date <= now()
        AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
    ) OR
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
    )
  );