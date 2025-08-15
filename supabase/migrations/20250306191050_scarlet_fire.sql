/*
  # Fix Profiles Table and Policies

  1. Changes
    - Drop existing policies to prevent recursion
    - Create new simplified policies using JWT claims
    - Add proper role validation
    - Fix user management permissions
    
  2. Security
    - Enable RLS on profiles table
    - Add policies for:
      - Admins can manage all profiles
      - Users can view all profiles
      - Users can update their own profile
      - Team members can view assigned clients
*/

-- Drop existing policies
DROP POLICY IF EXISTS "admin_manage_all_profiles" ON profiles;
DROP POLICY IF EXISTS "team_members_view_assigned_clients" ON profiles;
DROP POLICY IF EXISTS "users_update_own_profile" ON profiles;
DROP POLICY IF EXISTS "users_view_all_profiles" ON profiles;

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN (
    auth.jwt() ->> 'role' = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to check if user is team member
CREATE OR REPLACE FUNCTION is_team_member()
RETURNS boolean AS $$
BEGIN
  RETURN (
    auth.jwt() ->> 'role' = 'team_member'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Admin policy - full access
CREATE POLICY "admin_manage_all_profiles" 
ON profiles
FOR ALL 
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

-- Users can view all profiles
CREATE POLICY "users_view_all_profiles" 
ON profiles
FOR SELECT 
TO authenticated
USING (true);

-- Users can update their own profile
CREATE POLICY "users_update_own_profile" 
ON profiles
FOR UPDATE 
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Team members can view assigned clients
CREATE POLICY "team_members_view_assigned_clients" 
ON profiles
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