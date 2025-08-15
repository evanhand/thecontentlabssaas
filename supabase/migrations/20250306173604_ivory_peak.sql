/*
  # Fix admin policies

  1. Changes
    - Update profiles table policies to ensure admins have full access
    - Add explicit admin access policy for clients
    - Fix admin policy conditions to use profiles table instead of users

  2. Security
    - Enable RLS
    - Add policies for admin access
*/

-- Drop existing admin policies that may be causing issues
DROP POLICY IF EXISTS "admin_full_access" ON profiles;
DROP POLICY IF EXISTS "admin_manage_team_member_access" ON team_member_access;

-- Recreate admin policies with correct conditions
CREATE POLICY "admin_full_access" ON profiles
  FOR ALL 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- Add explicit admin access policy for team member access
CREATE POLICY "admin_manage_team_member_access" ON team_member_access
  FOR ALL 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- Update other policies to ensure admin access
ALTER POLICY "team_member_view_access" ON team_member_access
  USING (
    team_member_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );