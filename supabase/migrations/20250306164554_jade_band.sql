/*
  # Add Team Member Access

  1. New Tables
    - `team_member_access`
      - `id` (uuid, primary key)
      - `client_id` (uuid, references profiles)
      - `team_member_id` (uuid, references profiles)
      - `created_at` (timestamp)
      - `created_by` (uuid, references profiles)

  2. Security
    - Enable RLS on team_member_access table
    - Add policies for admin management
    - Add policies for team member access
    - Update content calendar policies

  3. Changes
    - Add unique constraint on client_id and team_member_id
    - Add cascade delete for client and team member references
*/

-- Create team member access table if it doesn't exist
DO $$ BEGIN
  CREATE TABLE IF NOT EXISTS team_member_access (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    team_member_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    created_at timestamptz DEFAULT now(),
    created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
    UNIQUE(client_id, team_member_id)
  );
EXCEPTION
  WHEN duplicate_table THEN NULL;
END $$;

-- Enable RLS
ALTER TABLE team_member_access ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "admin_manage_team_member_access" ON team_member_access;
DROP POLICY IF EXISTS "view_own_team_member_access" ON team_member_access;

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

-- Drop existing content calendar policy if it exists
DROP POLICY IF EXISTS "content_calendar_access_policy" ON content_calendar;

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