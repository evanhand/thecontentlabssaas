/*
  # Fix RLS Policies with Proper Type Handling

  1. Changes
    - Drop all existing policies to start fresh
    - Create new simplified policies using raw_user_meta_data
    - Add proper access control for admins, users, and editors
    - Fix type casting issues between name and uuid
    
  2. Security
    - Admins have full access via metadata role check
    - Users can only access their own data
    - Editors can access enabled clients
    - No recursive policy checks
*/

-- First, disable RLS temporarily to avoid any issues during policy changes
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_ideas DISABLE ROW LEVEL SECURITY;

-- Drop ALL existing policies to start fresh
DO $$ 
BEGIN
  -- Drop profiles policies
  DROP POLICY IF EXISTS "profiles_read_policy" ON public.profiles;
  DROP POLICY IF EXISTS "profiles_update_policy" ON public.profiles;
  DROP POLICY IF EXISTS "Admins can manage all profiles" ON public.profiles;
  DROP POLICY IF EXISTS "Users can view and update their own profile" ON public.profiles;
  DROP POLICY IF EXISTS "Team members can view assigned clients" ON public.profiles;
  DROP POLICY IF EXISTS "admin_manage_profiles" ON public.profiles;
  DROP POLICY IF EXISTS "user_manage_own_profile" ON public.profiles;
  DROP POLICY IF EXISTS "team_member_view_clients" ON public.profiles;
  DROP POLICY IF EXISTS "admin_full_access" ON public.profiles;
  DROP POLICY IF EXISTS "users_own_profile" ON public.profiles;
  DROP POLICY IF EXISTS "editors_access_enabled_clients" ON public.profiles;
  DROP POLICY IF EXISTS "admin_manage_all_profiles" ON public.profiles;
  DROP POLICY IF EXISTS "users_manage_own_profile" ON public.profiles;
  DROP POLICY IF EXISTS "editors_view_enabled_profiles" ON public.profiles;

  -- Drop content ideas policies
  DROP POLICY IF EXISTS "content_ideas_access_policy" ON public.content_ideas;
  DROP POLICY IF EXISTS "Users can manage their own content ideas" ON public.content_ideas;
  DROP POLICY IF EXISTS "Admins can manage all content ideas" ON public.content_ideas;
  DROP POLICY IF EXISTS "Team members can view assigned client ideas" ON public.content_ideas;
  DROP POLICY IF EXISTS "admin_manage_content_ideas" ON public.content_ideas;
  DROP POLICY IF EXISTS "user_manage_own_content_ideas" ON public.content_ideas;
  DROP POLICY IF EXISTS "team_member_view_client_ideas" ON public.content_ideas;
  DROP POLICY IF EXISTS "admin_manage_ideas" ON public.content_ideas;
  DROP POLICY IF EXISTS "users_own_ideas" ON public.content_ideas;
  DROP POLICY IF EXISTS "editors_view_enabled_ideas" ON public.content_ideas;
  DROP POLICY IF EXISTS "admins_manage_all_ideas" ON public.content_ideas;
  DROP POLICY IF EXISTS "users_manage_own_ideas" ON public.content_ideas;
  DROP POLICY IF EXISTS "editors_view_enabled_client_ideas" ON public.content_ideas;
END $$;

-- Re-enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_ideas ENABLE ROW LEVEL SECURITY;

-- Create new profile policies with proper type handling
CREATE POLICY "admin_access_profiles" ON public.profiles
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND auth.users.raw_user_meta_data->>'role' = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND auth.users.raw_user_meta_data->>'role' = 'admin'
  )
);

CREATE POLICY "user_access_own_profile" ON public.profiles
FOR ALL TO authenticated
USING (auth.uid()::uuid = id::uuid)
WITH CHECK (auth.uid()::uuid = id::uuid);

CREATE POLICY "editor_view_enabled_profiles" ON public.profiles
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND auth.users.raw_user_meta_data->>'role' = 'editor'
  )
  AND footage_upload_enabled = true
);

-- Create new content ideas policies with proper type handling
CREATE POLICY "admin_access_ideas" ON public.content_ideas
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND auth.users.raw_user_meta_data->>'role' = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND auth.users.raw_user_meta_data->>'role' = 'admin'
  )
);

CREATE POLICY "user_access_own_ideas" ON public.content_ideas
FOR ALL TO authenticated
USING (auth.uid()::uuid = user_id::uuid)
WITH CHECK (auth.uid()::uuid = user_id::uuid);

CREATE POLICY "editor_view_enabled_ideas" ON public.content_ideas
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND auth.users.raw_user_meta_data->>'role' = 'editor'
  )
  AND EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = content_ideas.user_id
    AND profiles.footage_upload_enabled = true
  )
);