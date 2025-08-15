/*
  # Fix Profile RLS Policy for Client Reordering

  1. Changes
    - Drop existing policies that might conflict
    - Create a new comprehensive policy that allows:
      - Users to update their own profiles
      - Admins to update any profile including sort order
    - Add explicit policy for bulk updates by admins
  
  2. Security
    - Maintains security by checking admin role
    - Allows bulk updates only for admins
*/

-- Drop existing policies that might conflict
DROP POLICY IF EXISTS "Enable profile updates" ON profiles;
DROP POLICY IF EXISTS "Enable update for users" ON profiles;

-- Create a new comprehensive update policy
CREATE POLICY "Enable profile updates"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (
    -- Users can update their own profile OR admins can update any profile
    auth.uid() = id OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    -- Same conditions for the check phase
    auth.uid() = id OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Add explicit policy for bulk updates by admins
CREATE POLICY "Enable bulk updates by admin"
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