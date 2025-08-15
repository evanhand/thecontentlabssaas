/*
  # Fix Editor RLS Policies

  1. Changes
    - Drop existing policies that cause recursion
    - Create new non-recursive policies for editors
    - Add proper access control for editors
    
  2. Security
    - Maintain proper access control
    - Prevent infinite recursion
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

-- Create base profile access policy
CREATE POLICY "base_profile_access"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (true);

-- Create admin profile access policy
CREATE POLICY "admin_profile_access"
  ON profiles
  FOR ALL
  TO authenticated
  USING (
    auth.jwt() ->> 'role' = 'admin'
  );

-- Create editor profile access policy
CREATE POLICY "editor_profile_access"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM editor_assignments
      WHERE editor_assignments.editor_id = auth.uid()
      AND editor_assignments.client_id = profiles.id
    )
  );

-- Create policy for admin to manage assignments
CREATE POLICY "admin_manage_assignments"
  ON editor_assignments
  FOR ALL
  TO authenticated
  USING (
    auth.jwt() ->> 'role' = 'admin'
  );

-- Create policy for editors to view their assignments
CREATE POLICY "editor_view_assignments"
  ON editor_assignments
  FOR SELECT
  TO authenticated
  USING (
    editor_id = auth.uid()
  );

-- Update content calendar policy
CREATE POLICY "editor_view_calendar"
  ON content_calendar
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM editor_assignments
      WHERE editor_assignments.editor_id = auth.uid()
      AND editor_assignments.client_id = content_calendar.user_id
    )
  );

-- Update content ideas policy
CREATE POLICY "editor_view_ideas"
  ON content_ideas
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM editor_assignments
      WHERE editor_assignments.editor_id = auth.uid()
      AND editor_assignments.client_id = content_ideas.user_id
    )
  );

-- Update onboarding responses policy
CREATE POLICY "editor_view_onboarding"
  ON onboarding_responses
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM editor_assignments
      WHERE editor_assignments.editor_id = auth.uid()
      AND editor_assignments.client_id = onboarding_responses.user_id
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_editor_assignments_editor_id ON editor_assignments(editor_id);
CREATE INDEX IF NOT EXISTS idx_editor_assignments_client_id ON editor_assignments(client_id);