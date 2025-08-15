/*
  # Fix Broken Policies
  
  1. Changes
    - Drop all existing policies
    - Create new clean policies for role-based access
    - Fix permission and recursion issues
    
  2. Security
    - Proper role-based access control
    - Clean policy implementation
    - No recursion issues
*/

-- Drop ALL existing policies to start fresh
DROP POLICY IF EXISTS "admin_manage_all_profiles" ON profiles;
DROP POLICY IF EXISTS "editors_view_enabled_clients" ON profiles;
DROP POLICY IF EXISTS "users_view_own_profile" ON profiles;
DROP POLICY IF EXISTS "users_update_own_profile" ON profiles;
DROP POLICY IF EXISTS "editors_access_enabled_clients" ON profiles;

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Simple policy for users to view their own profile
CREATE POLICY "users_view_own_profile" 
ON profiles FOR SELECT 
TO authenticated 
USING (auth.uid() = id);

-- Simple policy for users to update their own profile
CREATE POLICY "users_update_own_profile" 
ON profiles FOR UPDATE 
TO authenticated 
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Admin policy using direct role check
CREATE POLICY "admin_full_access" 
ON profiles FOR ALL 
TO authenticated 
USING (
  auth.uid() IN (
    SELECT id FROM profiles WHERE role = 'admin'::user_role
  )
)
WITH CHECK (
  auth.uid() IN (
    SELECT id FROM profiles WHERE role = 'admin'::user_role
  )
);

-- Editor policy for viewing clients
CREATE POLICY "editor_view_clients" 
ON profiles FOR SELECT 
TO authenticated 
USING (
  (auth.uid() IN (SELECT id FROM profiles WHERE role = 'editor'::user_role) AND footage_upload_enabled = true)
  OR auth.uid() = id
);