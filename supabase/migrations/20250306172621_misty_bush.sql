/*
  # Fix Profiles Policy Recursion

  1. Changes
    - Drop existing problematic profiles policy
    - Create new non-recursive policy for profiles access
    - Fix infinite recursion in admin role check
    - Maintain proper access control

  2. Security
    - Ensure proper RLS
    - Fix admin access without recursion
    - Maintain team member access to assigned clients
*/

-- Drop existing problematic policy
DROP POLICY IF EXISTS "profiles_access_policy" ON profiles;
DROP POLICY IF EXISTS "team_members_can_view_assigned_clients" ON profiles;
DROP POLICY IF EXISTS "team_member_access_profiles" ON profiles;

-- Create new non-recursive policy
CREATE POLICY "team_member_access_profiles_v2" ON profiles
FOR SELECT
TO authenticated
USING (
  -- Allow users to view their own profile
  id = auth.uid()
  OR
  -- Allow access to admin profiles without recursion
  role = 'admin'
  OR
  -- Allow team members to view assigned clients
  EXISTS (
    SELECT 1 
    FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = profiles.id
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
    AND team_member_access.start_date <= now()
  )
  OR
  -- Allow admins to view all profiles
  EXISTS (
    SELECT 1
    FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND auth.users.raw_user_meta_data->>'role' = 'admin'
  )
);