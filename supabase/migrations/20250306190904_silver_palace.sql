/*
  # Fix Profiles Table Policies

  1. Changes
    - Simplify profiles table RLS policies
    - Remove recursive policy checks
    - Use JWT claims for role verification
    
  2. Security
    - Enable RLS on profiles table
    - Add policies for:
      - Admins can manage all profiles
      - Users can view all profiles
      - Users can update their own profile
*/

-- Drop existing policies
DROP POLICY IF EXISTS "admin_manage_all_profiles" ON profiles;
DROP POLICY IF EXISTS "team_members_view_assigned_clients" ON profiles;
DROP POLICY IF EXISTS "users_update_own_profile" ON profiles;
DROP POLICY IF EXISTS "users_view_all_profiles" ON profiles;

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Admin policy - full access
CREATE POLICY "admin_manage_all_profiles" 
ON profiles
FOR ALL 
TO authenticated
USING (auth.jwt() ->> 'role' = 'admin')
WITH CHECK (auth.jwt() ->> 'role' = 'admin');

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