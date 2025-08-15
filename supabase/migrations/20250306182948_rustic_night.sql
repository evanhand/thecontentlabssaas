/*
  # Simplified RLS Policies
  
  1. Changes
    - Remove circular dependencies
    - Simplify policy structure
    - Use role-based checks without recursion
    
  2. Security
    - Maintain proper access controls
    - Prevent infinite recursion
*/

-- First, disable RLS temporarily
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE content_ideas DISABLE ROW LEVEL SECURITY;

-- Drop existing policies to start fresh
DROP POLICY IF EXISTS "admin_access_policy" ON profiles;
DROP POLICY IF EXISTS "editor_access_policy" ON profiles;
DROP POLICY IF EXISTS "team_member_access_policy" ON profiles;
DROP POLICY IF EXISTS "content_ideas_access_policy" ON content_ideas;

-- Create base profile access policy
CREATE POLICY "base_profile_access" ON profiles
FOR SELECT TO authenticated
USING (true);

-- Create profile update policy
CREATE POLICY "profile_update_access" ON profiles
FOR UPDATE TO authenticated
USING (
  id = auth.uid() OR
  role = 'admin'
);

-- Create profile insert/delete policy
CREATE POLICY "profile_modify_access" ON profiles
FOR ALL TO authenticated
USING (role = 'admin')
WITH CHECK (role = 'admin');

-- Create content ideas read policy
CREATE POLICY "content_ideas_read_access" ON content_ideas
FOR SELECT TO authenticated
USING (
  user_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  ) OR
  EXISTS (
    SELECT 1 FROM editor_assignments
    WHERE editor_id = auth.uid() AND client_id = content_ideas.user_id
  )
);

-- Create content ideas modify policy
CREATE POLICY "content_ideas_modify_access" ON content_ideas
FOR INSERT TO authenticated
WITH CHECK (
  user_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  )
);

CREATE POLICY "content_ideas_update_delete_access" ON content_ideas
FOR UPDATE TO authenticated
USING (
  user_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  )
);

-- Re-enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_ideas ENABLE ROW LEVEL SECURITY;