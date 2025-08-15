/*
  # Add Editor Role and Policies

  1. Changes
    - Add 'editor' to user_role enum type
    - Add policies for editors to view clients with footage upload enabled
    - Add policies for editors to view content calendar
    - Add performance indexes

  2. Security
    - Editors can only view clients with footage upload enabled
    - Editors can only view content for those clients
    - Maintains existing admin and client permissions
*/

-- Create a new enum type with editor role
CREATE TYPE user_role_new AS ENUM ('admin', 'client', 'team_member', 'editor');

-- Update the profiles table to use the new enum
ALTER TABLE profiles 
  ALTER COLUMN role DROP DEFAULT;

-- Migrate data to the new enum
ALTER TABLE profiles
  ALTER COLUMN role TYPE user_role_new USING 
    CASE role::text
      WHEN 'admin' THEN 'admin'::user_role_new
      WHEN 'client' THEN 'client'::user_role_new
      WHEN 'team_member' THEN 'team_member'::user_role_new
      ELSE 'client'::user_role_new
    END;

-- Drop old enum and rename new one
DROP TYPE user_role;
ALTER TYPE user_role_new RENAME TO user_role;

-- Reset the default
ALTER TABLE profiles 
  ALTER COLUMN role SET DEFAULT 'client'::user_role;

-- Create policy for editors to view clients with footage upload enabled
CREATE POLICY "Editors can view footage upload clients"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    (role = 'client' AND footage_upload_enabled = true AND EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'editor'
    )) OR
    auth.uid() = id OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create policy for editors to view content calendar
CREATE POLICY "Editors can view content for footage upload clients"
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

-- Add performance indexes
CREATE INDEX IF NOT EXISTS idx_profiles_role_footage 
  ON profiles(role, footage_upload_enabled)
  WHERE role = 'client' AND footage_upload_enabled = true;