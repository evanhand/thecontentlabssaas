/*
  # Update Footage Upload Policies

  1. Changes
    - Add explicit policy for footage upload management
    - Add policy for clients to view their own footage upload settings
    
  2. Security
    - Only admins can update footage upload settings
    - Clients can view their own settings
*/

-- Drop existing policies that might conflict
DROP POLICY IF EXISTS "Enable profile updates" ON profiles;
DROP POLICY IF EXISTS "Admin can update any profile" ON profiles;

-- Create comprehensive update policy for admins
CREATE POLICY "Admin can update any profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create policy for footage upload settings
CREATE POLICY "Users can view their footage upload settings"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role IN ('admin', 'editor')
    )
  );

-- Create explicit policy for footage upload management
CREATE POLICY "Admin can manage footage upload settings"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );