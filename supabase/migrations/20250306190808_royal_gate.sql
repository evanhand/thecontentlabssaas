/*
  # Fix Team Member Access and Deletion

  1. Changes
    - Simplify team member access policies
    - Add proper cascading deletes
    - Use JWT claims for role checks
    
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
USING (auth.jwt() ->> 'role' = 'admin')
WITH CHECK (auth.jwt() ->> 'role' = 'admin');

-- Team member view policy
CREATE POLICY "team_member_view_access" 
ON team_member_access
FOR SELECT 
TO authenticated
USING (
  team_member_id = auth.uid() OR
  auth.jwt() ->> 'role' = 'admin'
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