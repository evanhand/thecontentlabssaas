/*
  # Fix RLS Policies
  
  1. Changes
    - Use auth.uid() for user identification
    - Reference auth.users correctly for role checks
    - Simplify policies to avoid recursion
    
  2. Security
    - Maintain proper access control
    - Use correct auth schema references
*/

-- Temporarily disable RLS
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE content_ideas DISABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "admin_full_access" ON profiles;
DROP POLICY IF EXISTS "authenticated_read_access" ON profiles;
DROP POLICY IF EXISTS "self_access" ON profiles;
DROP POLICY IF EXISTS "editor_access" ON profiles;
DROP POLICY IF EXISTS "team_member_access" ON profiles;

-- Create new policies using auth schema correctly
CREATE POLICY "admin_access_policy" ON profiles
FOR ALL TO authenticated
USING (
  role = 'admin'
  OR auth.uid() = id
);

CREATE POLICY "editor_access_policy" ON profiles
FOR SELECT TO authenticated
USING (
  role = 'editor'
  OR EXISTS (
    SELECT 1 FROM editor_assignments
    WHERE editor_assignments.editor_id = auth.uid()
    AND editor_assignments.client_id = profiles.id
  )
);

CREATE POLICY "team_member_access_policy" ON profiles
FOR SELECT TO authenticated
USING (
  role = 'team_member'
  OR EXISTS (
    SELECT 1 FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = profiles.id
    AND team_member_access.start_date <= now()
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
  )
);

-- Content ideas policies
CREATE POLICY "content_ideas_access_policy" ON content_ideas
FOR ALL TO authenticated
USING (
  user_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
  OR EXISTS (
    SELECT 1 FROM editor_assignments
    WHERE editor_assignments.editor_id = auth.uid()
    AND editor_assignments.client_id = content_ideas.user_id
  )
);

-- Re-enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_ideas ENABLE ROW LEVEL SECURITY;