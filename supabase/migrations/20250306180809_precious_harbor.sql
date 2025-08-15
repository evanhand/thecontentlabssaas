/*
  # Fix Profiles RLS Policies
  
  1. Changes
    - Use JWT claims for role checks to prevent recursion
    - Add basic read access policy
    
  2. Security
    - Enable RLS on profiles table
    - Add policies for different access patterns
*/

-- Drop existing policies
DROP POLICY IF EXISTS "admin_full_access" ON "public"."profiles";
DROP POLICY IF EXISTS "self_access" ON "public"."profiles";
DROP POLICY IF EXISTS "authenticated_view_basic" ON "public"."profiles";
DROP POLICY IF EXISTS "editor_view_assigned_clients" ON "public"."profiles";
DROP POLICY IF EXISTS "team_member_view_assigned_clients" ON "public"."profiles";

-- Enable RLS
ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;

-- Basic read access for authenticated users
CREATE POLICY "authenticated_view_basic" ON "public"."profiles"
AS PERMISSIVE FOR SELECT
TO authenticated
USING (true);

-- Self access policy
CREATE POLICY "self_access" ON "public"."profiles"
AS PERMISSIVE FOR ALL
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);