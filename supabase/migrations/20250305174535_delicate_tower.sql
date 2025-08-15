/*
  # Add Editor Role and Assignment System

  1. Changes
    - Add editor role to user_role enum type
    - Create editor assignments table
    - Update RLS policies for editor access
    - Add performance indexes

  2. Security
    - Enable RLS on editor_assignments table
    - Add policies for admin management
    - Add policies for editor view access
    - Drop and recreate affected policies
*/

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Admins can manage editor assignments" ON editor_assignments;
DROP POLICY IF EXISTS "Editors can view their assignments" ON editor_assignments;
DROP POLICY IF EXISTS "Editors can view assigned client content" ON content_calendar;
DROP POLICY IF EXISTS "Editors can view assigned client ideas" ON content_ideas;
DROP POLICY IF EXISTS "Editors can view assigned client onboarding" ON onboarding_responses;

-- Create new enum type with editor role
DO $$ BEGIN
  ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'editor';
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Create editor assignments table if it doesn't exist
CREATE TABLE IF NOT EXISTS editor_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  editor_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  created_by uuid NOT NULL REFERENCES profiles(id),
  UNIQUE(editor_id, client_id)
);

-- Enable RLS
ALTER TABLE editor_assignments ENABLE ROW LEVEL SECURITY;

-- Create policy for admin to manage assignments
CREATE POLICY "Admins can manage editor assignments"
  ON editor_assignments
  FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  ));

-- Create policy for editors to view their assignments
CREATE POLICY "Editors can view their assignments"
  ON editor_assignments
  FOR SELECT
  TO authenticated
  USING (
    editor_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'editor'
    )
  );

-- Update content calendar policy to include editor assignments
CREATE POLICY "Editors can view assigned client content"
  ON content_calendar
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM editor_assignments
      WHERE editor_id = auth.uid()
      AND client_id = content_calendar.user_id
    ) OR
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Update content ideas policy
CREATE POLICY "Editors can view assigned client ideas"
  ON content_ideas
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM editor_assignments
      WHERE editor_id = auth.uid()
      AND client_id = content_ideas.user_id
    ) OR
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Update onboarding responses policy
CREATE POLICY "Editors can view assigned client onboarding"
  ON onboarding_responses
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM editor_assignments
      WHERE editor_id = auth.uid()
      AND client_id = onboarding_responses.user_id
    ) OR
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Add performance indexes
CREATE INDEX IF NOT EXISTS idx_editor_assignments_editor_id ON editor_assignments(editor_id);
CREATE INDEX IF NOT EXISTS idx_editor_assignments_client_id ON editor_assignments(client_id);