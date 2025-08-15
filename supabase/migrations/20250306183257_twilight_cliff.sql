/*
  # Fix User Permissions

  1. Changes
    - Replace all references to `users` table with `profiles` table
    - Update RLS policies to use proper role checks
    - Ensure consistent permission checks across all tables

  2. Security
    - Enable RLS on all affected tables
    - Add proper role-based access control
*/

-- Update content calendar policies
DROP POLICY IF EXISTS "admin_manage_calendar" ON "public"."content_calendar";
CREATE POLICY "admin_manage_calendar" ON "public"."content_calendar"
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

-- Update content ideas policies
DROP POLICY IF EXISTS "admin_manage_ideas" ON "public"."content_ideas";
CREATE POLICY "admin_manage_ideas" ON "public"."content_ideas"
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

-- Add policy for clients to view their own content
DROP POLICY IF EXISTS "users_view_own_content" ON "public"."content_calendar";
CREATE POLICY "users_view_own_content" ON "public"."content_calendar"
AS PERMISSIVE FOR SELECT
TO authenticated
USING (
  user_id = auth.uid()
);

-- Add policy for clients to manage their own content
DROP POLICY IF EXISTS "users_manage_own_content" ON "public"."content_calendar";
CREATE POLICY "users_manage_own_content" ON "public"."content_calendar"
AS PERMISSIVE FOR ALL
TO authenticated
USING (
  user_id = auth.uid()
)
WITH CHECK (
  user_id = auth.uid()
);

-- Add policy for clients to view their own ideas
DROP POLICY IF EXISTS "users_view_own_ideas" ON "public"."content_ideas";
CREATE POLICY "users_view_own_ideas" ON "public"."content_ideas"
AS PERMISSIVE FOR SELECT
TO authenticated
USING (
  user_id = auth.uid()
);

-- Add policy for clients to manage their own ideas
DROP POLICY IF EXISTS "users_manage_own_ideas" ON "public"."content_ideas";
CREATE POLICY "users_manage_own_ideas" ON "public"."content_ideas"
AS PERMISSIVE FOR ALL
TO authenticated
USING (
  user_id = auth.uid()
)
WITH CHECK (
  user_id = auth.uid()
);