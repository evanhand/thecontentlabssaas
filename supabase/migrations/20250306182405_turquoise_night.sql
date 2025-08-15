/*
  # Fix Database Permissions

  1. Changes
    - Set up proper role-based access control
    - Admins get full access
    - Clients can only access their own data
    - Editors can access clients with footage upload enabled

  2. Security
    - Enable RLS on all tables
    - Add proper policies
    - Prevent unauthorized access
*/

-- Drop all existing policies to start fresh
DROP POLICY IF EXISTS "profiles_read_policy" ON "public"."profiles";
DROP POLICY IF EXISTS "profiles_update_policy" ON "public"."profiles";
DROP POLICY IF EXISTS "content_ideas_access_policy" ON "public"."content_ideas";
DROP POLICY IF EXISTS "Users can manage their own content ideas" ON "public"."content_ideas";
DROP POLICY IF EXISTS "Admins can manage all profiles" ON "public"."profiles";
DROP POLICY IF EXISTS "Users can view and update their own profile" ON "public"."profiles";
DROP POLICY IF EXISTS "Team members can view assigned clients" ON "public"."profiles";
DROP POLICY IF EXISTS "Admins can manage all content ideas" ON "public"."content_ideas";
DROP POLICY IF EXISTS "Team members can view assigned client ideas" ON "public"."content_ideas";
DROP POLICY IF EXISTS "admin_manage_profiles" ON "public"."profiles";
DROP POLICY IF EXISTS "user_manage_own_profile" ON "public"."profiles";
DROP POLICY IF EXISTS "team_member_view_clients" ON "public"."profiles";
DROP POLICY IF EXISTS "admin_manage_content_ideas" ON "public"."content_ideas";
DROP POLICY IF EXISTS "user_manage_own_content_ideas" ON "public"."content_ideas";
DROP POLICY IF EXISTS "team_member_view_client_ideas" ON "public"."content_ideas";

-- Enable RLS on tables
ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."content_ideas" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."content_calendar" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."calendar_comments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."messages" ENABLE ROW LEVEL SECURITY;

-- Profile Policies
CREATE POLICY "admin_full_access" ON "public"."profiles"
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  )
);

CREATE POLICY "users_own_profile" ON "public"."profiles"
FOR ALL TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

CREATE POLICY "editors_access_enabled_clients" ON "public"."profiles"
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'editor'
    AND profiles.footage_upload_enabled = true
  )
);

-- Content Ideas Policies
CREATE POLICY "admin_manage_ideas" ON "public"."content_ideas"
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  )
);

CREATE POLICY "users_own_ideas" ON "public"."content_ideas"
FOR ALL TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "editors_view_enabled_client_ideas" ON "public"."content_ideas"
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM auth.users, profiles
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'editor'
    AND profiles.id = content_ideas.user_id
    AND profiles.footage_upload_enabled = true
  )
);

-- Content Calendar Policies
CREATE POLICY "admin_manage_calendar" ON "public"."content_calendar"
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  )
);

CREATE POLICY "users_own_calendar" ON "public"."content_calendar"
FOR ALL TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "editors_view_enabled_calendars" ON "public"."content_calendar"
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM auth.users, profiles
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'editor'
    AND profiles.id = content_calendar.user_id
    AND profiles.footage_upload_enabled = true
  )
);

-- Calendar Comments Policies
CREATE POLICY "admin_manage_comments" ON "public"."calendar_comments"
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  )
);

CREATE POLICY "users_view_own_comments" ON "public"."calendar_comments"
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM content_calendar
    WHERE content_calendar.id = calendar_comments.content_id
    AND content_calendar.user_id = auth.uid()
  )
);

CREATE POLICY "editors_view_enabled_comments" ON "public"."calendar_comments"
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM auth.users, profiles, content_calendar
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'editor'
    AND content_calendar.id = calendar_comments.content_id
    AND profiles.id = content_calendar.user_id
    AND profiles.footage_upload_enabled = true
  )
);

-- Messages Policies
CREATE POLICY "admin_manage_messages" ON "public"."messages"
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  )
);

CREATE POLICY "users_view_own_messages" ON "public"."messages"
FOR SELECT TO authenticated
USING (
  auth.uid() = recipient_id OR auth.uid() = sender_id
);