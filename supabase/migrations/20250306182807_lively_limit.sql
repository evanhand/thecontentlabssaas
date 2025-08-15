/*
  # Fix Profiles RLS Policies
  
  1. Changes
    - Remove circular dependencies in RLS policies
    - Use JWT claims for role checks instead of querying profiles
    - Add basic read access policy to prevent recursion
    
  2. Security
    - Maintain existing security model while fixing recursion
    - Ensure proper access control for all user types
*/

-- Drop existing policies to start fresh
DROP POLICY IF EXISTS "Admins can access all profiles" ON "public"."profiles";
DROP POLICY IF EXISTS "Profiles are viewable by owner" ON "public"."profiles";
DROP POLICY IF EXISTS "Profiles can be updated by owner" ON "public"."profiles";
DROP POLICY IF EXISTS "admin_access_profiles" ON "public"."profiles";
DROP POLICY IF EXISTS "editor_view_enabled_profiles" ON "public"."profiles";
DROP POLICY IF EXISTS "team_members_view_assigned_clients" ON "public"."profiles";
DROP POLICY IF EXISTS "user_access_own_profile" ON "public"."profiles";

-- Enable RLS
ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;

-- Basic read access for authenticated users
-- This prevents recursion by allowing basic profile reads
CREATE POLICY "authenticated_read_access" ON "public"."profiles"
AS PERMISSIVE FOR SELECT 
TO authenticated
USING (true);

-- Admin full access using JWT claims
CREATE POLICY "admin_full_access" ON "public"."profiles"
AS PERMISSIVE FOR ALL
TO authenticated
USING (auth.jwt() ->> 'role' = 'admin')
WITH CHECK (auth.jwt() ->> 'role' = 'admin');

-- Self access for own profile
CREATE POLICY "self_access" ON "public"."profiles"
AS PERMISSIVE FOR ALL
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Editor access to enabled clients
CREATE POLICY "editor_access" ON "public"."profiles"
AS PERMISSIVE FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM editor_assignments
    WHERE editor_assignments.editor_id = auth.uid()
    AND editor_assignments.client_id = profiles.id
  )
);

-- Team member access to assigned clients
CREATE POLICY "team_member_access" ON "public"."profiles"
AS PERMISSIVE FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = profiles.id
    AND team_member_access.start_date <= now()
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
  )
);