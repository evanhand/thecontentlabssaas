/*
  # Fix content calendar policies

  This migration updates the content calendar policies to ensure proper access control:
  
  1. Changes
    - Drops all existing policies to avoid conflicts
    - Adds comprehensive policies for content management
    - Ensures proper access for admins, users, and editors
*/

-- First drop ALL existing policies to avoid conflicts
DO $$ 
BEGIN
  -- Drop all policies for the content_calendar table
  EXECUTE (
    SELECT string_agg(
      format('DROP POLICY IF EXISTS %I ON content_calendar', policyname),
      '; '
    )
    FROM pg_policies 
    WHERE tablename = 'content_calendar'
  );
END $$;

-- Ensure RLS is enabled
ALTER TABLE content_calendar ENABLE ROW LEVEL SECURITY;

-- Add policy for admins to manage all content
CREATE POLICY "admin_manage_all_content"
ON content_calendar
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'::user_role
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'::user_role
  )
);

-- Add policy for users to manage their own content
CREATE POLICY "users_manage_own_content"
ON content_calendar
FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Add policy for editors to view assigned client content
CREATE POLICY "editors_view_client_content"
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