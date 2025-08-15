/*
  # Fix Profiles Table Policies

  1. Changes
    - Remove circular dependency in RLS policies
    - Use auth.uid() and user metadata for role checks
    - Simplify policies for better performance
    
  2. Security
    - Enable RLS on profiles table
    - Add policies for:
      - Admins can manage all profiles
      - Users can view all profiles
      - Users can update their own profile
      - Team members can view assigned clients
*/

-- First drop existing policies
DROP POLICY IF EXISTS "Allow admins full access" ON profiles;
DROP POLICY IF EXISTS "Allow users to read all profiles" ON profiles;
DROP POLICY IF EXISTS "Allow users to update own profile" ON profiles;
DROP POLICY IF EXISTS "Allow team members to access assigned clients" ON profiles;

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Admin policy - full access
CREATE POLICY "admin_manage_all_profiles" 
ON profiles
FOR ALL 
TO authenticated
USING (auth.jwt() ->> 'role' = 'admin')
WITH CHECK (auth.jwt() ->> 'role' = 'admin');

-- View policy - all authenticated users can view profiles
CREATE POLICY "users_view_all_profiles" 
ON profiles
FOR SELECT 
TO authenticated
USING (true);

-- Update policy - users can update their own profile
CREATE POLICY "users_update_own_profile" 
ON profiles
FOR UPDATE 
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Team member access policy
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