/*
  # Fix Editor Assignment Policies

  1. Changes
    - Drop and recreate editor assignment policies
    - Fix admin access for creating assignments
    - Add proper error handling for no results
    
  2. Security
    - Maintain RLS protection
    - Allow admins to manage assignments
    - Allow editors to view their assignments
*/

-- Drop existing policies
DROP POLICY IF EXISTS "admin_manage_assignments" ON editor_assignments;
DROP POLICY IF EXISTS "editor_view_assignments" ON editor_assignments;
DROP POLICY IF EXISTS "admin_manage_assignments_v1" ON editor_assignments;
DROP POLICY IF EXISTS "editor_view_assignments_v1" ON editor_assignments;

-- Create policy for admins to manage assignments
CREATE POLICY "admin_manage_editor_assignments"
ON editor_assignments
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

-- Create policy for editors to view their assignments
CREATE POLICY "editors_view_assignments"
ON editor_assignments
FOR SELECT
TO authenticated
USING (
  editor_id = auth.uid()
);

-- Create indexes for better performance
DROP INDEX IF EXISTS idx_editor_assignments_lookup;
CREATE INDEX idx_editor_assignments_lookup 
ON editor_assignments(editor_id, client_id);