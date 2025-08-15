/*
  # Add Editor Role
  
  1. Changes
    - Adds 'editor' role type to user_role enum
    - Creates policies for editor access
  
  2. Security
    - Adds RLS policies for editors
    - Maintains existing security model
*/

BEGIN;

-- Create a new type with the additional value
CREATE TYPE user_role_new AS ENUM ('admin', 'client', 'team_member', 'editor');

-- Update existing data to use new type
ALTER TABLE profiles 
  ALTER COLUMN role TYPE user_role_new 
  USING (role::text)::user_role_new;

-- Drop old type and rename new one
DROP TYPE user_role;
ALTER TYPE user_role_new RENAME TO user_role;

-- Create policy for editors to view clients with footage upload
CREATE POLICY "Editors can view clients with footage upload"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    footage_upload_enabled = true AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'editor'
    )
  );

-- Create policy for editors to view content calendar
CREATE POLICY "Editors can view content calendar"
  ON content_calendar
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = content_calendar.user_id 
      AND p.footage_upload_enabled = true
      AND EXISTS (
        SELECT 1 FROM profiles
        WHERE id = auth.uid() AND role = 'editor'
      )
    ) OR
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

COMMIT;