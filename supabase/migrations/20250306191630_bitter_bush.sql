/*
  # Fix Permissions for Content Access

  1. Changes
    - Reset and simplify RLS policies for content access
    - Ensure admins have full access to all content
    - Allow editors to access clients with footage upload enabled
    - Restrict clients to their own content only

  2. Security
    - Enable RLS on all affected tables
    - Add appropriate policies for each role
*/

-- Content Calendar Permissions
ALTER TABLE content_calendar ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_manage_all_content" ON content_calendar;
DROP POLICY IF EXISTS "clients_manage_own_content" ON content_calendar;
DROP POLICY IF EXISTS "editors_view_client_content" ON content_calendar;

CREATE POLICY "admin_access_all_content" ON content_calendar
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "editors_access_enabled_clients" ON content_calendar
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'editor'
      AND EXISTS (
        SELECT 1 FROM profiles client
        WHERE client.id = content_calendar.user_id
        AND client.footage_upload_enabled = true
      )
    )
  );

CREATE POLICY "clients_access_own_content" ON content_calendar
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid());

-- Content Ideas Permissions
ALTER TABLE content_ideas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_manage_all_ideas" ON content_ideas;
DROP POLICY IF EXISTS "clients_manage_own_ideas" ON content_ideas;
DROP POLICY IF EXISTS "editors_view_client_ideas" ON content_ideas;

CREATE POLICY "admin_access_all_ideas" ON content_ideas
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "editors_access_enabled_ideas" ON content_ideas
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'editor'
      AND EXISTS (
        SELECT 1 FROM profiles client
        WHERE client.id = content_ideas.user_id
        AND client.footage_upload_enabled = true
      )
    )
  );

CREATE POLICY "clients_access_own_ideas" ON content_ideas
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid());