/*
  # Add editor client access policy

  1. Changes
    - Add policy to allow editors to view clients with footage_upload_enabled = true
    - This ensures editors can only see clients they should have access to

  2. Security
    - Editors can only view clients with footage_upload_enabled = true
    - Maintains existing security for other roles
*/

-- Add policy for editors to view enabled clients
CREATE POLICY "editors_view_enabled_clients" ON profiles
  FOR SELECT
  TO authenticated
  USING (
    (check_user_role(auth.uid(), 'editor'::user_role) AND footage_upload_enabled = true)
    OR (auth.uid() = id)
  );