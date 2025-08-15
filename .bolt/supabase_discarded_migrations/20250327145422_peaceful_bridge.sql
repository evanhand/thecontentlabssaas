/*
  # Fix Onboarding Data Access

  1. Changes
    - Drop all existing policies first
    - Recreate policies with proper access control
    - Add automatic onboarding response creation
    
  2. Security
    - Enable RLS
    - Add proper access control
*/

-- Drop ALL existing policies to avoid conflicts
DO $$ 
DECLARE 
  pol RECORD;
BEGIN
  FOR pol IN (
    SELECT policyname 
    FROM pg_policies 
    WHERE tablename = 'onboarding_responses'
  )
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON onboarding_responses', pol.policyname);
  END LOOP;
END $$;

-- Enable RLS
ALTER TABLE onboarding_responses ENABLE ROW LEVEL SECURITY;

-- Create policy for users to view their own responses
CREATE POLICY "users_view_own_responses"
ON onboarding_responses
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Create policy for admins to view all responses
CREATE POLICY "admins_view_all_responses"
ON onboarding_responses
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

-- Create policy for editors to view assigned clients
CREATE POLICY "editors_view_client_onboarding"
ON onboarding_responses
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM editor_assignments
    WHERE editor_assignments.editor_id = auth.uid()
    AND editor_assignments.client_id = onboarding_responses.user_id
  )
);

-- Create policy for team members to view assigned clients
CREATE POLICY "team_members_view_onboarding"
ON onboarding_responses
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = onboarding_responses.user_id
    AND team_member_access.start_date <= now()
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
  )
);

-- Create policy for users to update their non-submitted responses
CREATE POLICY "users_update_non_submitted"
ON onboarding_responses
FOR UPDATE
TO authenticated
USING (
  user_id = auth.uid() 
  AND (NOT is_submitted OR EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  ))
)
WITH CHECK (
  user_id = auth.uid()
  AND (NOT is_submitted OR EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  ))
);

-- Create function to ensure onboarding responses exist
CREATE OR REPLACE FUNCTION create_onboarding_responses()
RETURNS trigger AS $$
BEGIN
  INSERT INTO onboarding_responses (
    user_id,
    responses,
    is_submitted
  )
  VALUES (
    NEW.id,
    '{}'::jsonb,
    false
  )
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to create onboarding responses when profile is created
DROP TRIGGER IF EXISTS create_onboarding_responses_trigger ON profiles;
CREATE TRIGGER create_onboarding_responses_trigger
  AFTER INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION create_onboarding_responses();

-- Create any missing onboarding responses for existing profiles
INSERT INTO onboarding_responses (user_id, responses, is_submitted)
SELECT id, '{}'::jsonb, false
FROM profiles
WHERE NOT EXISTS (
  SELECT 1 FROM onboarding_responses WHERE user_id = profiles.id
);