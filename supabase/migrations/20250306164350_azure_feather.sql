/*
  # Team Member Access Schema Update

  1. Changes
    - Drop existing policies if they exist
    - Create team member access table if not exists
    - Enable RLS
    - Add new policies for:
      - Admin management
      - Team member access
      - Content calendar access

  2. Security
    - Enable RLS on team_member_access table
    - Policies ensure:
      - Admins can manage all access
      - Team members can view their own access
      - Content calendar access includes team members
*/

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Admins can manage team member access" ON team_member_access;
DROP POLICY IF EXISTS "Team members can view their own access" ON team_member_access;
DROP POLICY IF EXISTS "Content calendar access control" ON content_calendar;

-- Create team member access table if not exists
CREATE TABLE IF NOT EXISTS team_member_access (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  team_member_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  UNIQUE(client_id, team_member_id)
);

-- Enable RLS
ALTER TABLE team_member_access ENABLE ROW LEVEL SECURITY;

-- Create new policies
CREATE POLICY "admin_manage_team_member_access"
  ON team_member_access
  FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  ));

CREATE POLICY "view_own_team_member_access"
  ON team_member_access
  FOR SELECT
  TO authenticated
  USING (team_member_id = auth.uid());

-- Create new content calendar policy that includes team member access
CREATE POLICY "content_calendar_access_policy"
  ON content_calendar
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM team_member_access
      WHERE team_member_access.team_member_id = auth.uid()
      AND team_member_access.client_id = content_calendar.user_id
    ) OR
    EXISTS (
      SELECT 1 FROM editor_assignments
      WHERE editor_assignments.editor_id = auth.uid()
      AND editor_assignments.client_id = content_calendar.user_id
    ) OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );