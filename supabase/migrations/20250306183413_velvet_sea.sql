/*
  # Fix RLS Policies to Use Profiles Table
  
  1. Changes
    - Replace all user role checks to use profiles table
    - Fix content access policies for clients
    - Add proper editor access policies
    - Clean up duplicate policies
  
  2. Security
    - Maintain RLS on all tables
    - Ensure proper role-based access
*/

-- Drop existing conflicting policies
DROP POLICY IF EXISTS "admin_access_ideas" ON "public"."content_ideas";
DROP POLICY IF EXISTS "admin_manage_ideas" ON "public"."content_ideas";
DROP POLICY IF EXISTS "content_ideas_modify_access" ON "public"."content_ideas";
DROP POLICY IF EXISTS "content_ideas_read_access" ON "public"."content_ideas";
DROP POLICY IF EXISTS "content_ideas_update_delete_access" ON "public"."content_ideas";
DROP POLICY IF EXISTS "editor_view_enabled_ideas" ON "public"."content_ideas";
DROP POLICY IF EXISTS "editors_view_enabled_ideas" ON "public"."content_ideas";
DROP POLICY IF EXISTS "team_members_view_client_ideas" ON "public"."content_ideas";
DROP POLICY IF EXISTS "user_access_own_ideas" ON "public"."content_ideas";
DROP POLICY IF EXISTS "users_manage_own_ideas" ON "public"."content_ideas";
DROP POLICY IF EXISTS "users_own_ideas" ON "public"."content_ideas";
DROP POLICY IF EXISTS "users_view_own_ideas" ON "public"."content_ideas";

-- Create new consolidated policies for content ideas
CREATE POLICY "admin_manage_all_ideas" ON "public"."content_ideas"
AS PERMISSIVE FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

CREATE POLICY "clients_manage_own_ideas" ON "public"."content_ideas"
AS PERMISSIVE FOR ALL
TO authenticated
USING (
  user_id = auth.uid()
)
WITH CHECK (
  user_id = auth.uid()
);

CREATE POLICY "editors_view_client_ideas" ON "public"."content_ideas"
AS PERMISSIVE FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM editor_assignments
    WHERE editor_assignments.editor_id = auth.uid()
    AND editor_assignments.client_id = content_ideas.user_id
  )
);

-- Drop existing conflicting calendar policies
DROP POLICY IF EXISTS "admin_manage_calendar" ON "public"."content_calendar";
DROP POLICY IF EXISTS "Content calendar admin full access" ON "public"."content_calendar";
DROP POLICY IF EXISTS "users_manage_own_content" ON "public"."content_calendar";
DROP POLICY IF EXISTS "users_own_calendar" ON "public"."content_calendar";
DROP POLICY IF EXISTS "users_view_own_content" ON "public"."content_calendar";

-- Create new consolidated policies for content calendar
CREATE POLICY "admin_manage_all_content" ON "public"."content_calendar"
AS PERMISSIVE FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

CREATE POLICY "clients_manage_own_content" ON "public"."content_calendar"
AS PERMISSIVE FOR ALL
TO authenticated
USING (
  user_id = auth.uid()
)
WITH CHECK (
  user_id = auth.uid()
);

CREATE POLICY "editors_view_client_content" ON "public"."content_calendar"
AS PERMISSIVE FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM editor_assignments
    WHERE editor_assignments.editor_id = auth.uid()
    AND editor_assignments.client_id = content_calendar.user_id
  )
);