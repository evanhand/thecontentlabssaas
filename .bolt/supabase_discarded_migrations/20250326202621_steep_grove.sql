/*
  # Fix Editor Access Policies

  1. Changes
    - Drop all existing policies first
    - Add editor assignment policies
    - Update content access policies
    
  2. Security
    - Editors can only view assigned clients
    - Maintain existing admin access
*/

-- Drop ALL existing policies to avoid conflicts
DO $$ 
DECLARE 
  pol RECORD;
BEGIN
  -- Drop policies from editor_assignments
  FOR pol IN (
    SELECT policyname 
    FROM pg_policies 
    WHERE tablename = 'editor_assignments'
  )
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON editor_assignments', pol.policyname);
  END LOOP;

  -- Drop policies from content_calendar
  FOR pol IN (
    SELECT policyname 
    FROM pg_policies 
    WHERE tablename = 'content_calendar'
  )
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON content_calendar', pol.policyname);
  END LOOP;

  -- Drop policies from content_ideas
  FOR pol IN (
    SELECT policyname 
    FROM pg_policies 
    WHERE tablename = 'content_ideas'
  )
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON content_ideas', pol.policyname);
  END LOOP;

  -- Drop policies from onboarding_responses
  FOR pol IN (
    SELECT policyname 
    FROM pg_policies 
    WHERE tablename = 'onboarding_responses'
  )
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON onboarding_responses', pol.policyname);
  END LOOP;

  -- Drop policies from profiles
  FOR pol IN (
    SELECT policyname 
    FROM pg_policies 
    WHERE tablename = 'profiles'
  )
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON profiles', pol.policyname);
  END LOOP;
END $$;

-- Create editor assignments table if it doesn't exist
CREATE TABLE IF NOT EXISTS editor_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  editor_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  client_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES profiles(id),
  UNIQUE(editor_id, client_id)
);

-- Enable RLS
ALTER TABLE editor_assignments ENABLE ROW LEVEL SECURITY;

-- Create policy for admin to manage assignments
CREATE POLICY "admin_manage_assignments_v1"
  ON editor_assignments
  FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  ));

-- Create policy for editors to view their assignments
CREATE POLICY "editor_view_assignments_v1"
  ON editor_assignments
  FOR SELECT
  TO authenticated
  USING (
    editor_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'editor'
    )
  );

-- Update content calendar policy to include editor assignments
CREATE POLICY "editor_view_calendars_v1"
  ON content_calendar
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM editor_assignments
      WHERE editor_assignments.editor_id = auth.uid()
      AND editor_assignments.client_id = content_calendar.user_id
    )
  );

-- Update content ideas policy
CREATE POLICY "editor_view_ideas_v1"
  ON content_ideas
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM editor_assignments
      WHERE editor_assignments.editor_id = auth.uid()
      AND editor_assignments.client_id = content_ideas.user_id
    )
  );

-- Update onboarding responses policy
CREATE POLICY "editor_view_onboarding_v1"
  ON onboarding_responses
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM editor_assignments
      WHERE editor_assignments.editor_id = auth.uid()
      AND editor_assignments.client_id = onboarding_responses.user_id
    )
  );

-- Update profiles policy
CREATE POLICY "editor_view_clients_v1"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM editor_assignments
      WHERE editor_assignments.editor_id = auth.uid()
      AND editor_assignments.client_id = profiles.id
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_editor_assignments_editor_id ON editor_assignments(editor_id);
CREATE INDEX IF NOT EXISTS idx_editor_assignments_client_id ON editor_assignments(client_id);