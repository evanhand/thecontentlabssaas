/*
  # Fix RLS Policies to Prevent Recursion
  
  1. Changes
    - Remove problematic recursive policies
    - Add direct role-based checks
    - Simplify policy logic
    
  2. Security
    - Maintain same access control
    - Use direct role checks
    - Prevent policy recursion
*/

-- Drop existing policies that may cause recursion
DROP POLICY IF EXISTS "profiles_read_policy" ON "public"."profiles";
DROP POLICY IF EXISTS "profiles_update_policy" ON "public"."profiles";
DROP POLICY IF EXISTS "content_ideas_access_policy" ON "public"."content_ideas";

-- Simple profiles policies with direct role checks
CREATE POLICY "profiles_read_policy" ON "public"."profiles"
FOR SELECT TO authenticated
USING (
  id = auth.uid() OR role = 'admin'
);

CREATE POLICY "profiles_update_policy" ON "public"."profiles"
FOR UPDATE TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- Simple content ideas policy with direct role check
CREATE POLICY "content_ideas_access_policy" ON "public"."content_ideas"
FOR ALL TO authenticated
USING (
  user_id = auth.uid() OR 
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
);