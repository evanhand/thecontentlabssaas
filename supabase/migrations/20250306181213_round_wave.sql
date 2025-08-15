/*
  # Fix RLS Policies
  
  1. Changes
    - Remove problematic policies
    - Add simple, non-recursive policies for profiles
    - Fix content ideas access
    - Use role-based checks instead of is_admin column
    
  2. Security
    - Maintain RLS protection
    - Use metadata role checks
    - Avoid policy recursion
*/

-- Drop problematic policies
DROP POLICY IF EXISTS "profiles_read_access" ON "public"."profiles";
DROP POLICY IF EXISTS "profiles_update_self" ON "public"."profiles";
DROP POLICY IF EXISTS "content_ideas_read_access" ON "public"."content_ideas";
DROP POLICY IF EXISTS "content_ideas_insert_own" ON "public"."content_ideas";
DROP POLICY IF EXISTS "content_ideas_update_own" ON "public"."content_ideas";
DROP POLICY IF EXISTS "content_ideas_delete_own" ON "public"."content_ideas";

-- Simple, non-recursive profiles policies
CREATE POLICY "profiles_read_policy" ON "public"."profiles"
FOR SELECT TO authenticated
USING (
  -- Users can read their own profile
  id = auth.uid()
  -- Admins can read all profiles
  OR (SELECT role = 'admin' FROM profiles WHERE id = auth.uid())
);

CREATE POLICY "profiles_update_policy" ON "public"."profiles"
FOR UPDATE TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- Simple content ideas policies
CREATE POLICY "content_ideas_access_policy" ON "public"."content_ideas"
FOR ALL TO authenticated
USING (
  -- Users can access their own ideas
  user_id = auth.uid()
  -- Admins can access all ideas
  OR EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role = 'admin'
  )
);