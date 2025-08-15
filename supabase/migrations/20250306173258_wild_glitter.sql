/*
  # Fix Profiles Table RLS Policies

  1. Changes
    - Remove recursive policy references
    - Simplify access control logic
    - Add clear policies for different roles
    
  2. Security
    - Enable RLS on profiles table
    - Add policies for:
      - Admin access
      - Self access
      - Team member access
      - Editor access
*/

-- First, drop existing policies to start fresh
DROP POLICY IF EXISTS "admin_full_access" ON profiles;
DROP POLICY IF EXISTS "users_self_access" ON profiles;
DROP POLICY IF EXISTS "team_member_client_access" ON profiles;
DROP POLICY IF EXISTS "editor_client_access" ON profiles;

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Admin access policy using auth.jwt() to avoid recursion
CREATE POLICY "admin_full_access"
ON profiles
FOR ALL
TO authenticated
USING (
  (auth.jwt() ->> 'role')::text = 'admin'
);

-- Users can view and update their own profile
CREATE POLICY "users_self_access"
ON profiles
FOR ALL 
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Team members can view assigned clients
CREATE POLICY "team_member_client_access"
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

-- Editors can view assigned clients
CREATE POLICY "editor_client_access"
ON profiles
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM editor_assignments
    WHERE editor_assignments.editor_id = auth.uid()
    AND editor_assignments.client_id = profiles.id
  )
);