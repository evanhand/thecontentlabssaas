/*
  # Fix User Policies

  1. Changes
    - Update all RLS policies to use profiles table instead of users table
    - Remove references to users.raw_user_meta_data
    - Add proper role checks using profiles.role
    - Ensure consistent policy naming and structure

  2. Security
    - Enable RLS on all affected tables
    - Update policies to use proper role checks
    - Maintain existing access patterns but with correct table references
*/

-- Update messages policies
DROP POLICY IF EXISTS "admin_manage_messages" ON messages;
DROP POLICY IF EXISTS "users_view_own_messages" ON messages;

CREATE POLICY "admins_manage_messages"
ON messages
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

CREATE POLICY "users_view_own_messages"
ON messages
FOR SELECT
TO authenticated
USING (
  auth.uid() = recipient_id OR auth.uid() = sender_id
);

-- Update calendar_comments policies
DROP POLICY IF EXISTS "admin_manage_comments" ON calendar_comments;
DROP POLICY IF EXISTS "editors_view_enabled_comments" ON calendar_comments;
DROP POLICY IF EXISTS "users_view_own_comments" ON calendar_comments;

CREATE POLICY "admins_manage_comments"
ON calendar_comments
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

CREATE POLICY "editors_view_enabled_comments"
ON calendar_comments
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'editor'
    AND EXISTS (
      SELECT 1 FROM content_calendar
      WHERE content_calendar.id = calendar_comments.content_id
      AND EXISTS (
        SELECT 1 FROM profiles client
        WHERE client.id = content_calendar.user_id
        AND client.footage_upload_enabled = true
      )
    )
  )
);

CREATE POLICY "users_view_own_comments"
ON calendar_comments
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM content_calendar
    WHERE content_calendar.id = calendar_comments.content_id
    AND content_calendar.user_id = auth.uid()
  )
);

-- Update content_calendar policies
DROP POLICY IF EXISTS "team_member_view_calendar" ON content_calendar;

CREATE POLICY "team_member_view_calendar"
ON content_calendar
FOR SELECT
TO authenticated
USING (
  user_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = content_calendar.user_id
    AND team_member_access.start_date <= now()
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
  )
  OR EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

-- Update onboarding_responses policies
DROP POLICY IF EXISTS "team_member_onboarding_access" ON onboarding_responses;

CREATE POLICY "team_member_onboarding_access"
ON onboarding_responses
FOR ALL
TO authenticated
USING (
  user_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM team_member_access
    WHERE team_member_access.team_member_id = auth.uid()
    AND team_member_access.client_id = onboarding_responses.user_id
    AND team_member_access.start_date <= now()
    AND (team_member_access.end_date IS NULL OR team_member_access.end_date > now())
  )
  OR EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);