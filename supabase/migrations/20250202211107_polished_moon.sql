/*
  # Fix Client Reordering

  1. Changes
    - Drop existing sort order policies
    - Create a simpler policy for admin updates
    - Add trigger to maintain sort order integrity
*/

-- Drop existing policies that might conflict
DROP POLICY IF EXISTS "Enable bulk updates by admin" ON profiles;

-- Create a simpler admin update policy
CREATE POLICY "Admin can update any profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create function to ensure sort order is always set
CREATE OR REPLACE FUNCTION ensure_client_sort_order()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.role = 'client' AND NEW.sort_order IS NULL THEN
    NEW.sort_order = (
      SELECT COALESCE(MAX(sort_order), 0) + 1
      FROM profiles
      WHERE role = 'client'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for new clients
CREATE TRIGGER set_client_sort_order
  BEFORE INSERT OR UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION ensure_client_sort_order();