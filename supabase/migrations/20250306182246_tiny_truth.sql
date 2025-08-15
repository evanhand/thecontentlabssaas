/*
  # Fix Recursive Policies

  1. Changes
    - Remove recursive policy checks
    - Use user metadata for role checks
    - Fix policy conflicts
    - Add proper role-based access control

  2. Security
    - Maintain proper access control
    - Prevent infinite recursion
    - Keep data secure
*/

-- Drop all existing policies to start fresh
DROP POLICY IF EXISTS "profiles_read_policy" ON "public"."profiles";
DROP POLICY IF EXISTS "profiles_update_policy" ON "public"."profiles";
DROP POLICY IF EXISTS "content_ideas_access_policy" ON "public"."content_ideas";
DROP POLICY IF EXISTS "Users can manage their own content ideas" ON "public"."content_ideas";
DROP POLICY IF EXISTS "Admins can manage all profiles" ON "public"."profiles";
DROP POLICY IF EXISTS "Users can view and update their own profile" ON "public"."profiles";
DROP POLICY IF EXISTS "Team members can view assigned clients" ON "public"."profiles";
DROP POLICY IF EXISTS "Admins can manage all content ideas" ON "public"."content_ideas";
DROP POLICY IF EXISTS "Team members can view assigned client ideas" ON "public"."content_ideas";
DROP POLICY IF EXISTS "admin_manage_profiles" ON "public"."profiles";
DROP POLICY IF EXISTS "user_manage_own_profile" ON "public"."profiles";
DROP POLICY IF EXISTS "team_member_view_clients" ON "public"."profiles";
DROP POLICY IF EXISTS "admin_manage_content_ideas" ON "public"."content_ideas";
DROP POLICY IF EXISTS "user_manage_own_content_ideas" ON "public"."content_ideas";
DROP POLICY IF EXISTS "team_member_view_client_ideas" ON "public"."content_ideas";

-- Create new profiles policies
CREATE POLICY "admin_manage_all_profiles" ON "public"."profiles"
FOR ALL TO authenticated
USING (
  (auth.jwt() ->> 'role')::text = 'admin'
)
WITH CHECK (
  (auth.jwt() ->> 'role')::text = 'admin'
);

CREATE POLICY "users_manage_own_profile" ON "public"."profiles"
FOR ALL TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

CREATE POLICY "team_members_view_assigned_clients" ON "public"."profiles"
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = profiles.id
    AND team_member_access.start_date <= now()
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
  )
);

-- Create content ideas policies
CREATE POLICY "admins_manage_all_ideas" ON "public"."content_ideas"
FOR ALL TO authenticated
USING (
  (auth.jwt() ->> 'role')::text = 'admin'
)
WITH CHECK (
  (auth.jwt() ->> 'role')::text = 'admin'
);

CREATE POLICY "users_manage_own_ideas" ON "public"."content_ideas"
FOR ALL TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "team_members_view_client_ideas" ON "public"."content_ideas"
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = content_ideas.user_id
    AND team_member_access.start_date <= now()
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
  )
);