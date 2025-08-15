/*
  # Fix Authentication Permissions

  1. Changes
    - Add proper RLS policies for profiles table
    - Fix user role management
    - Ensure proper access control
    
  2. Security
    - Enable RLS on profiles table
    - Add policies for:
      - Admins can manage all profiles
      - Users can view all profiles
      - Users can update their own profile
*/

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to start fresh
DROP POLICY IF EXISTS "admin_manage_all_profiles" ON profiles;
DROP POLICY IF EXISTS "users_update_own_profile" ON profiles;
DROP POLICY IF EXISTS "users_view_all_profiles" ON profiles;

-- Admin policy - full access
CREATE POLICY "admin_manage_all_profiles" 
ON profiles
FOR ALL 
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

-- Users can update their own profile
CREATE POLICY "users_update_own_profile" 
ON profiles
FOR UPDATE 
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- All authenticated users can view profiles
CREATE POLICY "users_view_all_profiles" 
ON profiles
FOR SELECT 
TO authenticated
USING (true);

-- Create helper function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;