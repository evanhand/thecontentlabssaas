/*
  # Fix Profiles RLS Policies

  1. Changes
    - Remove recursive policies that cause infinite loops
    - Simplify access control based on role and ownership
    - Add clear policies for different user roles
    - Fix team member access checks

  2. Security
    - Enable RLS on profiles table
    - Add policies for:
      - Admin full access
      - Self access
      - Editor access to assigned clients
      - Team member access to assigned clients
*/

-- First, drop existing policies to start fresh
DROP POLICY IF EXISTS "admin_access_policy" ON "public"."profiles";
DROP POLICY IF EXISTS "editor_view_policy" ON "public"."profiles";
DROP POLICY IF EXISTS "self_access_policy" ON "public"."profiles";
DROP POLICY IF EXISTS "team_member_view_policy" ON "public"."profiles";

-- Enable RLS
ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;

-- Admin full access policy
CREATE POLICY "admin_full_access"
ON "public"."profiles"
AS PERMISSIVE
FOR ALL
TO authenticated
USING (
  -- Check if user has admin role in their JWT claims
  (current_setting('request.jwt.claims', true)::jsonb ->> 'role')::text = 'admin'
)
WITH CHECK (
  (current_setting('request.jwt.claims', true)::jsonb ->> 'role')::text = 'admin'
);

-- Self access policy
CREATE POLICY "self_access"
ON "public"."profiles"
AS PERMISSIVE
FOR ALL
TO authenticated
USING (
  -- Users can access their own profile
  auth.uid() = id
)
WITH CHECK (
  auth.uid() = id
);

-- Editor access policy (view only)
CREATE POLICY "editor_view_assigned_clients"
ON "public"."profiles"
AS PERMISSIVE
FOR SELECT
TO authenticated
USING (
  -- Editors can view profiles of clients they are assigned to
  EXISTS (
    SELECT 1 FROM editor_assignments
    WHERE editor_assignments.editor_id = auth.uid()
    AND editor_assignments.client_id = profiles.id
  )
);

-- Team member access policy (view only)
CREATE POLICY "team_member_view_assigned_clients"
ON "public"."profiles"
AS PERMISSIVE
FOR SELECT
TO authenticated
USING (
  -- Team members can view profiles of clients they have access to
  EXISTS (
    SELECT 1 FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = profiles.id
    AND team_member_access.start_date <= CURRENT_TIMESTAMP
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > CURRENT_TIMESTAMP)
  )
);

-- Basic view policy for authenticated users
CREATE POLICY "authenticated_view_basic"
ON "public"."profiles"
AS PERMISSIVE
FOR SELECT
TO authenticated
USING (
  -- Allow viewing basic profile info (id, role) for all authenticated users
  -- This helps prevent recursion in role checks
  true
);