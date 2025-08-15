/*
  # Fix Profiles RLS Policies
  
  1. Changes
    - Drop existing policies that cause recursion
    - Create simplified policies that avoid circular references
    - Use JWT claims for role checks
    
  2. Security
    - Maintain proper access control
    - Prevent infinite recursion
*/

-- Drop existing policies
DROP POLICY IF EXISTS "base_profile_access" ON profiles;
DROP POLICY IF EXISTS "admin_profile_access" ON profiles;
DROP POLICY IF EXISTS "editor_profile_access" ON profiles;

-- Create simplified policies
CREATE POLICY "profiles_base_access"
ON profiles
FOR SELECT 
TO authenticated
USING (
  -- Users can view their own profile
  id = auth.uid() OR
  -- Admins can view all profiles
  auth.jwt() ->> 'role' = 'admin' OR
  -- Editors can view assigned clients
  (
    auth.jwt() ->> 'role' = 'editor' AND
    EXISTS (
      SELECT 1 FROM editor_assignments
      WHERE editor_assignments.editor_id = auth.uid()
      AND editor_assignments.client_id = profiles.id
    )
  )
);

-- Admin can manage all profiles
CREATE POLICY "profiles_admin_access"
ON profiles
FOR ALL
TO authenticated
USING (auth.jwt() ->> 'role' = 'admin')
WITH CHECK (auth.jwt() ->> 'role' = 'admin');

-- Users can update their own profile
CREATE POLICY "profiles_self_update"
ON profiles
FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());