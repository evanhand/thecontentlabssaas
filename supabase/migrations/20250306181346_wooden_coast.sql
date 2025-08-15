/*
  # Fix Admin Access in RLS Policies

  1. Changes
    - Update RLS policies to properly handle admin access
    - Fix profile and content ideas access for admins
    - Ensure proper role-based checks
    
  2. Security
    - Enable RLS on tables
    - Add proper admin access policies
    - Maintain data isolation between users
*/

-- Drop existing policies that may be causing issues
DROP POLICY IF EXISTS "profiles_read_policy" ON "public"."profiles";
DROP POLICY IF EXISTS "profiles_update_policy" ON "public"."profiles";
DROP POLICY IF EXISTS "content_ideas_access_policy" ON "public"."content_ideas";

-- Create new profiles policies
CREATE POLICY "profiles_read_policy" ON "public"."profiles"
FOR SELECT TO authenticated
USING (
  -- Users can read their own profile
  id = auth.uid() OR
  -- Admins can read all profiles
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  )
);

CREATE POLICY "profiles_update_policy" ON "public"."profiles"
FOR UPDATE TO authenticated
USING (
  -- Users can update their own profile
  id = auth.uid() OR
  -- Admins can update any profile
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  )
)
WITH CHECK (
  -- Same conditions for the check
  id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  )
);

-- Create new content ideas policy
CREATE POLICY "content_ideas_access_policy" ON "public"."content_ideas"
FOR ALL TO authenticated
USING (
  -- Users can access their own ideas
  user_id = auth.uid() OR
  -- Admins can access all ideas
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  )
);