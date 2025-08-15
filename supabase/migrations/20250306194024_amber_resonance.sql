/*
  # Complete Security Rebuild
  
  1. Changes
    - Disable RLS temporarily
    - Drop all existing policies
    - Create new function for role verification
    - Create clean, simple policies
    - Re-enable RLS
    
  2. Security
    - Separate role verification function
    - Simple, direct policies
    - No circular dependencies
    - Clear access patterns
*/

-- Temporarily disable RLS to avoid any issues during rebuild
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- Drop ALL existing policies
DROP POLICY IF EXISTS "admin_manage_all_profiles" ON profiles;
DROP POLICY IF EXISTS "editors_view_enabled_clients" ON profiles;
DROP POLICY IF EXISTS "users_view_own_profile" ON profiles;
DROP POLICY IF EXISTS "users_update_own_profile" ON profiles;
DROP POLICY IF EXISTS "editors_access_enabled_clients" ON profiles;
DROP POLICY IF EXISTS "admin_full_access" ON profiles;
DROP POLICY IF EXISTS "editor_view_clients" ON profiles;

-- Create helper function for role checks
CREATE OR REPLACE FUNCTION check_user_role(user_id uuid, required_role user_role)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = user_id 
    AND role = required_role
  );
END;
$$;

-- Re-enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create new clean policies

-- Everyone can view their own profile
CREATE POLICY "users_view_own_profile" ON profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id);

-- Everyone can update their own profile
CREATE POLICY "users_update_own_profile" ON profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Admins can do everything
CREATE POLICY "admin_full_access" ON profiles
  FOR ALL TO authenticated
  USING (check_user_role(auth.uid(), 'admin'::user_role))
  WITH CHECK (check_user_role(auth.uid(), 'admin'::user_role));

-- Editors can view enabled clients
CREATE POLICY "editor_view_clients" ON profiles
  FOR SELECT TO authenticated
  USING (
    (check_user_role(auth.uid(), 'editor'::user_role) AND footage_upload_enabled = true)
    OR auth.uid() = id
  );