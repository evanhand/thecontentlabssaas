/*
  # Update Team Member Access Controls

  1. Changes
    - Add access_level column to team_member_access table
    - Add start_date and end_date columns
    - Update RLS policies to reflect new access control system

  2. Security
    - Maintain existing RLS policies
    - Add new policies for access level controls
*/

-- Add new columns if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'team_member_access' AND column_name = 'access_level'
  ) THEN
    ALTER TABLE team_member_access 
    ADD COLUMN access_level text NOT NULL DEFAULT 'viewer'
    CHECK (access_level IN ('viewer', 'editor'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'team_member_access' AND column_name = 'start_date'
  ) THEN
    ALTER TABLE team_member_access 
    ADD COLUMN start_date timestamptz NOT NULL DEFAULT now();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'team_member_access' AND column_name = 'end_date'
  ) THEN
    ALTER TABLE team_member_access 
    ADD COLUMN end_date timestamptz;
  END IF;
END $$;

-- Create function to check team member access
CREATE OR REPLACE FUNCTION check_team_member_access(p_team_member_id uuid, p_client_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM team_member_access
    WHERE team_member_id = p_team_member_id
    AND client_id = p_client_id
    AND (end_date IS NULL OR end_date > now())
    AND start_date <= now()
  );
END;
$$;

-- Update policies to handle access levels
CREATE POLICY "team_member_viewer_policy"
  ON content_calendar
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM team_member_access
      WHERE team_member_access.team_member_id = auth.uid()
      AND team_member_access.client_id = content_calendar.user_id
      AND team_member_access.access_level = 'viewer'
      AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
      AND team_member_access.start_date <= now()
    )
  );

CREATE POLICY "team_member_editor_policy"
  ON content_calendar
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM team_member_access
      WHERE team_member_access.team_member_id = auth.uid()
      AND team_member_access.client_id = content_calendar.user_id
      AND team_member_access.access_level = 'editor'
      AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
      AND team_member_access.start_date <= now()
    )
  );