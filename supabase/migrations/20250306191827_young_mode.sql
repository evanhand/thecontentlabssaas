/*
  # Fix Team Member Access and Permissions

  1. Changes
    - Simplify team member access policies
    - Fix infinite recursion in profile checks
    - Use direct role checks instead of nested queries
    
  2. Security
    - Enable RLS on team_member_access table
    - Add policies for:
      - Admins can manage all team member access
      - Team members can view their own access
*/

-- Drop existing policies
DROP POLICY IF EXISTS "admin_manage_team_member_access" ON team_member_access;
DROP POLICY IF EXISTS "team_member_view_access" ON team_member_access;

-- Enable RLS
ALTER TABLE team_member_access ENABLE ROW LEVEL SECURITY;

-- Admin policy - full access
CREATE POLICY "admin_manage_team_member_access" 
ON team_member_access
FOR ALL 
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

-- Team member view policy
CREATE POLICY "team_member_view_access" 
ON team_member_access
FOR SELECT 
TO authenticated
USING (
  team_member_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

-- Add cascading deletes
ALTER TABLE team_member_access
DROP CONSTRAINT IF EXISTS team_member_access_team_member_id_fkey,
ADD CONSTRAINT team_member_access_team_member_id_fkey
  FOREIGN KEY (team_member_id)
  REFERENCES profiles(id)
  ON DELETE CASCADE;

ALTER TABLE team_member_access
DROP CONSTRAINT IF EXISTS team_member_access_client_id_fkey,
ADD CONSTRAINT team_member_access_client_id_fkey
  FOREIGN KEY (client_id)
  REFERENCES profiles(id)
  ON DELETE CASCADE;