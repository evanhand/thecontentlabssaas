/*
  # Fix Profiles RLS Policies
  
  1. Changes
    - Remove circular dependencies in RLS policies
    - Use JWT claims for role checks instead of querying profiles
    - Simplify access patterns to prevent recursion
    
  2. Security
    - Enable RLS on profiles table
    - Add policies for different access patterns:
      - Admin full access based on JWT claims
      - Self access for own profile
      - Basic read access for authenticated users
      - Editor access to assigned clients
      - Team member access to assigned clients
*/

-- Drop existing policies to start fresh
DROP POLICY IF EXISTS "admin_full_access" ON "public"."profiles";
DROP POLICY IF EXISTS "self_access" ON "public"."profiles";
DROP POLICY IF EXISTS "authenticated_view_basic" ON "public"."profiles";
DROP POLICY IF EXISTS "editor_view_assigned_clients" ON "public"."profiles";
DROP POLICY IF EXISTS "team_member_view_assigned_clients" ON "public"."profiles";

-- Enable RLS
ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;

-- Admin full access policy using JWT claims
CREATE POLICY "admin_full_access" ON "public"."profiles"
AS PERMISSIVE FOR ALL
TO authenticated
USING (auth.jwt() ->> 'role' = 'admin')
WITH CHECK (auth.jwt() ->> 'role' = 'admin');

-- Self access policy
CREATE POLICY "self_access" ON "public"."profiles"
AS PERMISSIVE FOR ALL
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Basic read access for authenticated users
-- This prevents recursion by allowing basic profile reads without additional checks
CREATE POLICY "authenticated_view_basic" ON "public"."profiles"
AS PERMISSIVE FOR SELECT
TO authenticated
USING (true);

-- Editor access to assigned clients
CREATE POLICY "editor_view_assigned_clients" ON "public"."profiles"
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
CREATE POLICY "team_member_view_assigned_clients" ON "public"."profiles"
AS PERMISSIVE FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = profiles.id
    AND team_member_access.start_date <= CURRENT_TIMESTAMP
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > CURRENT_TIMESTAMP)
  )
);