/*
  # Fix RLS Policies for Admin Access

  1. Changes
    - Drop all existing policies to avoid conflicts
    - Recreate policies with proper role checks
    - Ensure proper data isolation between users
    
  2. Security
    - Enable RLS on all tables
    - Add proper admin access policies
    - Maintain data isolation between users
*/

-- Drop ALL existing policies to avoid conflicts
DROP POLICY IF EXISTS "profiles_read_policy" ON "public"."profiles";
DROP POLICY IF EXISTS "profiles_update_policy" ON "public"."profiles";
DROP POLICY IF EXISTS "content_ideas_access_policy" ON "public"."content_ideas";
DROP POLICY IF EXISTS "Admins can manage all profiles" ON "public"."profiles";
DROP POLICY IF EXISTS "Users can view and update their own profile" ON "public"."profiles";
DROP POLICY IF EXISTS "Team members can view assigned clients" ON "public"."profiles";
DROP POLICY IF EXISTS "Admins can manage all content ideas" ON "public"."content_ideas";
DROP POLICY IF EXISTS "Users can manage their own content ideas" ON "public"."content_ideas";
DROP POLICY IF EXISTS "Team members can view assigned client ideas" ON "public"."content_ideas";

-- Create new profiles policies
CREATE POLICY "admin_manage_profiles" ON "public"."profiles"
FOR ALL TO authenticated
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

CREATE POLICY "user_manage_own_profile" ON "public"."profiles"
FOR ALL TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

CREATE POLICY "team_member_view_clients" ON "public"."profiles"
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
CREATE POLICY "admin_manage_content_ideas" ON "public"."content_ideas"
FOR ALL TO authenticated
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

CREATE POLICY "user_manage_own_content_ideas" ON "public"."content_ideas"
FOR ALL TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "team_member_view_client_ideas" ON "public"."content_ideas"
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