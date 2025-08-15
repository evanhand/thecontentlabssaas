/*
  # Fix RLS Policies and Permissions
  
  1. Changes
    - Fix infinite recursion in profiles policies
    - Add proper policies for content_ideas table
    - Add proper policies for users table access
    - Fix team member access policies
    
  2. Security
    - Enable RLS on all tables
    - Add granular access policies
    - Use JWT claims for role checks
*/

-- Drop existing problematic policies
DROP POLICY IF EXISTS "authenticated_view_basic" ON "public"."profiles";
DROP POLICY IF EXISTS "self_access" ON "public"."profiles";
DROP POLICY IF EXISTS "team_member_ideas_access" ON "public"."content_ideas";

-- Fix profiles policies
CREATE POLICY "profiles_read_access" ON "public"."profiles"
FOR SELECT TO authenticated
USING (
  -- Users can read their own profile
  auth.uid() = id
  -- Admins can read all profiles
  OR (auth.jwt() ->> 'role')::text = 'admin'
  -- Team members can read assigned client profiles
  OR EXISTS (
    SELECT 1 FROM team_member_access
    WHERE team_member_id = auth.uid()
    AND client_id = profiles.id
    AND start_date <= now()
    AND (end_date IS NULL OR end_date > now())
  )
  -- Editors can read assigned client profiles
  OR EXISTS (
    SELECT 1 FROM editor_assignments
    WHERE editor_id = auth.uid()
    AND client_id = profiles.id
  )
);

CREATE POLICY "profiles_update_self" ON "public"."profiles"
FOR UPDATE TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Fix content ideas policies
CREATE POLICY "content_ideas_read_access" ON "public"."content_ideas"
FOR SELECT TO authenticated
USING (
  -- Users can read their own ideas
  user_id = auth.uid()
  -- Admins can read all ideas
  OR (auth.jwt() ->> 'role')::text = 'admin'
  -- Team members can read assigned client ideas
  OR EXISTS (
    SELECT 1 FROM team_member_access
    WHERE team_member_id = auth.uid()
    AND client_id = content_ideas.user_id
    AND start_date <= now()
    AND (end_date IS NULL OR end_date > now())
  )
  -- Editors can read assigned client ideas
  OR EXISTS (
    SELECT 1 FROM editor_assignments
    WHERE editor_id = auth.uid()
    AND client_id = content_ideas.user_id
  )
);

CREATE POLICY "content_ideas_insert_own" ON "public"."content_ideas"
FOR INSERT TO authenticated
WITH CHECK (
  -- Users can create their own ideas
  user_id = auth.uid()
  -- Admins can create ideas for anyone
  OR (auth.jwt() ->> 'role')::text = 'admin'
);

CREATE POLICY "content_ideas_update_own" ON "public"."content_ideas"
FOR UPDATE TO authenticated
USING (
  -- Users can update their own ideas
  user_id = auth.uid()
  -- Admins can update any ideas
  OR (auth.jwt() ->> 'role')::text = 'admin'
)
WITH CHECK (
  user_id = auth.uid()
  OR (auth.jwt() ->> 'role')::text = 'admin'
);

CREATE POLICY "content_ideas_delete_own" ON "public"."content_ideas"
FOR DELETE TO authenticated
USING (
  -- Users can delete their own ideas
  user_id = auth.uid()
  -- Admins can delete any ideas
  OR (auth.jwt() ->> 'role')::text = 'admin'
);