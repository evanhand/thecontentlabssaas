/*
  # Fix Editor Role and Assignments

  1. Changes
    - Drop and recreate editor role enum value to ensure it exists
    - Add missing editor role policies
    - Clean up any orphaned auth accounts without profiles
    - Add editor assignment indexes and policies

  2. Security
    - Enable RLS on all affected tables
    - Add appropriate policies for editors
*/

-- First ensure the editor role exists
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type 
    WHERE typname = 'user_role' 
    AND typarray = 'user_role[]'::regtype::oid
  ) THEN
    CREATE TYPE user_role AS ENUM ('admin', 'client', 'team_member', 'editor');
  ELSE
    -- Add editor if it doesn't exist
    ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'editor';
  END IF;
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

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Admins can manage editor assignments" ON editor_assignments;
DROP POLICY IF EXISTS "Editors can view their assignments" ON editor_assignments;

-- Create new policies
CREATE POLICY "Admins can manage editor assignments"
  ON editor_assignments
  FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  ));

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

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_editor_assignments_editor_id ON editor_assignments(editor_id);
CREATE INDEX IF NOT EXISTS idx_editor_assignments_client_id ON editor_assignments(client_id);

-- Update content calendar policy
DROP POLICY IF EXISTS "Editors can view assigned client content" ON content_calendar;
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
DROP POLICY IF EXISTS "Editors can view assigned client ideas" ON content_ideas;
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
DROP POLICY IF EXISTS "Editors can view assigned client onboarding" ON onboarding_responses;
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

-- Clean up any orphaned auth accounts
DELETE FROM auth.users
WHERE id NOT IN (
  SELECT id FROM profiles
);