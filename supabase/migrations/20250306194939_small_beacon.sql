/*
  # Fix Admin Permissions

  1. Changes
    - Grant admin role full access to all tables
    - Add comprehensive policies for admin access
    - Fix permission denied errors
    - Enable RLS but ensure admin bypass

  2. Security
    - Maintain RLS for other roles
    - Grant admin full access through policies
    - Ensure proper table access
*/

-- Create admin check function
CREATE OR REPLACE FUNCTION is_admin() 
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM auth.users
    JOIN profiles ON profiles.id = auth.users.id
    WHERE auth.users.id = auth.uid()
    AND profiles.role = 'admin'::user_role
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Enable RLS on all tables
ALTER TABLE IF EXISTS profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS content_ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS content_calendar ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS user_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS onboarding_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS social_media_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS editor_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS team_member_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS client_health_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS calendar_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS milestone_notification_settings ENABLE ROW LEVEL SECURITY;

-- Drop existing conflicting policies
DROP POLICY IF EXISTS "Admins can manage all content ideas" ON content_ideas;
DROP POLICY IF EXISTS "Admins can manage all calendar content" ON content_calendar;
DROP POLICY IF EXISTS "Admins can manage all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can manage all messages" ON messages;
DROP POLICY IF EXISTS "Admins can manage all comments" ON user_comments;
DROP POLICY IF EXISTS "Admins can manage all onboarding responses" ON onboarding_responses;
DROP POLICY IF EXISTS "Admins can manage all stats" ON social_media_stats;

-- Create new admin policies with full access
CREATE POLICY "admin_access_all" ON profiles FOR ALL TO authenticated
USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "admin_access_all" ON content_ideas FOR ALL TO authenticated
USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "admin_access_all" ON content_calendar FOR ALL TO authenticated
USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "admin_access_all" ON messages FOR ALL TO authenticated
USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "admin_access_all" ON user_comments FOR ALL TO authenticated
USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "admin_access_all" ON onboarding_responses FOR ALL TO authenticated
USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "admin_access_all" ON social_media_stats FOR ALL TO authenticated
USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "admin_access_all" ON editor_assignments FOR ALL TO authenticated
USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "admin_access_all" ON team_member_access FOR ALL TO authenticated
USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "admin_access_all" ON client_health_scores FOR ALL TO authenticated
USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "admin_access_all" ON calendar_comments FOR ALL TO authenticated
USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "admin_access_all" ON milestone_notification_settings FOR ALL TO authenticated
USING (is_admin()) WITH CHECK (is_admin());

-- Grant necessary permissions to authenticated users
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO authenticated;