/*
  # Fix RLS Recursion with Role-Based Access

  1. Changes
    - Simplify RLS policies to use role metadata instead of profile lookups
    - Fix infinite recursion in admin access checks
    - Maintain proper access control without circular dependencies
    
  2. Security
    - Enable RLS on tables
    - Add proper admin access policies
    - Maintain data isolation between users
*/

-- Drop existing policies that are causing recursion
DROP POLICY IF EXISTS "profiles_read_policy" ON "public"."profiles";
DROP POLICY IF EXISTS "profiles_update_policy" ON "public"."profiles";
DROP POLICY IF EXISTS "content_ideas_access_policy" ON "public"."content_ideas";

-- Create new profiles policies using role metadata
CREATE POLICY "profiles_read_policy" ON "public"."profiles"
FOR SELECT TO authenticated
USING (
  -- Users can read their own profile
  id = auth.uid() OR
  -- Admins can read all profiles
  (auth.jwt() ->> 'role')::text = 'admin'
);

CREATE POLICY "profiles_update_policy" ON "public"."profiles"
FOR UPDATE TO authenticated
USING (
  -- Users can update their own profile
  id = auth.uid() OR
  -- Admins can update any profile
  (auth.jwt() ->> 'role')::text = 'admin'
)
WITH CHECK (
  -- Same conditions for the check
  id = auth.uid() OR
  (auth.jwt() ->> 'role')::text = 'admin'
);

-- Create new content ideas policy using role metadata
CREATE POLICY "content_ideas_access_policy" ON "public"."content_ideas"
FOR ALL TO authenticated
USING (
  -- Users can access their own ideas
  user_id = auth.uid() OR
  -- Admins can access all ideas
  (auth.jwt() ->> 'role')::text = 'admin'
);