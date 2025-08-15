/*
  # Fix Profile Access Policies

  1. Changes
    - Drop all existing problematic profile policies
    - Create new non-recursive policies for profile access
    - Simplify team member access logic
    - Use JWT claims for admin checks to prevent recursion

  2. Security
    - Maintain proper access control
    - Prevent policy recursion
    - Keep RLS enabled
*/

-- First drop all existing problematic policies
DROP POLICY IF EXISTS "team_member_access_profiles" ON profiles;
DROP POLICY IF EXISTS "team_member_access_profiles_v2" ON profiles;
DROP POLICY IF EXISTS "team_member_access_profiles_v3" ON profiles;
DROP POLICY IF EXISTS "team_members_can_view_assigned_clients" ON profiles;
DROP POLICY IF EXISTS "Enable profile updates" ON profiles;
DROP POLICY IF EXISTS "Enable read access for users" ON profiles;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON profiles;
DROP POLICY IF EXISTS "Admin can update any profile" ON profiles;
DROP POLICY IF EXISTS "team_member_profiles_access" ON profiles;

-- Create base profile policies
CREATE POLICY "profiles_base_access" ON profiles
FOR SELECT TO authenticated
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
    AND team_member_access.start_date <= now()
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
  )
  OR
  -- Admin access via JWT metadata
  (auth.jwt() ->> 'role')::text = 'admin'
);

-- Allow users to update their own profiles
CREATE POLICY "profiles_self_update" ON profiles
FOR UPDATE TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- Allow admins to update any profile
CREATE POLICY "profiles_admin_update" ON profiles
FOR UPDATE TO authenticated
USING ((auth.jwt() ->> 'role')::text = 'admin')
WITH CHECK ((auth.jwt() ->> 'role')::text = 'admin');

-- Allow users to insert their own profile
CREATE POLICY "profiles_self_insert" ON profiles
FOR INSERT TO authenticated
WITH CHECK (id = auth.uid());