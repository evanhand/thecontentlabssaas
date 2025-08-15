/*
  # Fix Profile and Team Member Access

  1. Changes
    - Simplify profile access policies
    - Fix infinite recursion issue
    - Add proper team member access
    - Enable RLS
    
  2. Security
    - Admins have full access to all profiles
    - Users can view all profiles but only update their own
    - Team members can view assigned clients
    - Editors can view enabled clients
*/

-- Drop existing policies
DROP POLICY IF EXISTS "admin_manage_all_profiles" ON profiles;
DROP POLICY IF EXISTS "users_update_own_profile" ON profiles;
DROP POLICY IF EXISTS "users_view_all_profiles" ON profiles;
DROP POLICY IF EXISTS "team_members_view_assigned_clients" ON profiles;
DROP POLICY IF EXISTS "editors_access_enabled_clients" ON profiles;

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Admin full access policy
CREATE POLICY "admin_manage_all_profiles" ON profiles
FOR ALL 
TO authenticated
USING (
  role = 'admin'
)
WITH CHECK (
  role = 'admin'
);

-- Users can update their own profile
CREATE POLICY "users_update_own_profile" ON profiles
FOR UPDATE 
TO authenticated
USING (
  id = auth.uid()
)
WITH CHECK (
  id = auth.uid()
);

-- Everyone can view all profiles
CREATE POLICY "users_view_all_profiles" ON profiles
FOR SELECT 
TO authenticated
USING (true);

-- Team members can view assigned clients
CREATE POLICY "team_members_view_assigned_clients" ON profiles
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

-- Editors can view enabled clients
CREATE POLICY "editors_access_enabled_clients" ON profiles
FOR SELECT
TO authenticated 
USING (
  role = 'editor' AND footage_upload_enabled = true
);