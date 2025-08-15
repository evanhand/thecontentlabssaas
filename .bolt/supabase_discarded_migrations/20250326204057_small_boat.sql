/*
  # Revert RLS Policies
  
  1. Changes
    - Drop policies created in previous migrations
    - Restore original policies
    - Fix recursion issues
    
  2. Security
    - Maintain proper access control
    - Prevent infinite recursion
*/

-- Drop ALL existing policies
DO $$ 
DECLARE 
  pol RECORD;
BEGIN
  FOR pol IN (
    SELECT schemaname, tablename, policyname 
    FROM pg_policies 
    WHERE schemaname = 'public'
  )
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', 
      pol.policyname, pol.schemaname, pol.tablename);
  END LOOP;
END $$;

-- Create base profile policies
CREATE POLICY "profiles_read_access"
ON profiles
FOR SELECT 
TO authenticated
USING (
  -- Users can read their own profile
  id = auth.uid() OR
  -- Admins can read all profiles
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  )
);

CREATE POLICY "profiles_update_own"
ON profiles
FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- Create editor assignment policies
CREATE POLICY "admin_manage_assignments"
ON editor_assignments
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  )
);

CREATE POLICY "editor_view_assignments"
ON editor_assignments
FOR SELECT
TO authenticated
USING (editor_id = auth.uid());

-- Create content calendar policies
CREATE POLICY "content_calendar_access"
ON content_calendar
FOR ALL
TO authenticated
USING (
  user_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  ) OR
  EXISTS (
    SELECT 1 FROM editor_assignments
    WHERE editor_assignments.editor_id = auth.uid()
    AND editor_assignments.client_id = content_calendar.user_id
  )
);

-- Create content ideas policies
CREATE POLICY "content_ideas_access"
ON content_ideas
FOR ALL
TO authenticated
USING (
  user_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  ) OR
  EXISTS (
    SELECT 1 FROM editor_assignments
    WHERE editor_assignments.editor_id = auth.uid()
    AND editor_assignments.client_id = content_ideas.user_id
  )
);

-- Create onboarding responses policies
CREATE POLICY "onboarding_responses_access"
ON onboarding_responses
FOR ALL
TO authenticated
USING (
  user_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  ) OR
  EXISTS (
    SELECT 1 FROM editor_assignments
    WHERE editor_assignments.editor_id = auth.uid()
    AND editor_assignments.client_id = onboarding_responses.user_id
  )
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_editor_assignments_lookup 
ON editor_assignments(editor_id, client_id);