/*
  # Fix Profiles Policies
  
  1. Changes
    - Drop existing problematic policies
    - Create new policies without recursion
    - Fix role-based access control
    
  2. Security
    - Maintain proper access controls
    - Prevent infinite recursion
    - Keep RLS enabled
*/

-- Drop existing problematic policies
DROP POLICY IF EXISTS "admin_manage_all_profiles" ON profiles;
DROP POLICY IF EXISTS "editors_access_enabled_clients" ON profiles;
DROP POLICY IF EXISTS "users_view_all_profiles" ON profiles;
DROP POLICY IF EXISTS "users_update_own_profile" ON profiles;

-- Create user_role type if not exists
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
    CREATE TYPE user_role AS ENUM ('admin', 'client', 'editor');
  END IF;
END $$;

-- Ensure profiles table has correct structure
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  full_name text,
  company text,
  avatar_url text,
  footage_upload_link text,
  footage_upload_enabled boolean DEFAULT false,
  sort_order integer,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  role user_role NOT NULL DEFAULT 'client'::user_role
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create new non-recursive policies
CREATE POLICY "admin_manage_all_profiles" ON profiles
  FOR ALL TO authenticated
  USING (
    (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE id = auth.uid()) = 'admin'
  )
  WITH CHECK (
    (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE id = auth.uid()) = 'admin'
  );

CREATE POLICY "editors_view_enabled_clients" ON profiles
  FOR SELECT TO authenticated
  USING (
    (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE id = auth.uid()) = 'editor'
    OR footage_upload_enabled = true
  );

CREATE POLICY "users_view_own_profile" ON profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid());

CREATE POLICY "users_update_own_profile" ON profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());