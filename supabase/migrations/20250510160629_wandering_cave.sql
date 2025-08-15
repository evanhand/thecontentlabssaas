/*
  # Fix Infinite Recursion in Profiles Policy
  
  1. Changes
    - Drop existing policies that cause recursion only if they exist
    - Create new non-recursive policies with unique names
    - Use direct role checks instead of nested queries
    
  2. Security
    - Maintain existing security model
    - Prevent infinite recursion
*/

-- Drop existing policies that cause recursion (only if they exist)
DO $$ 
BEGIN
  -- Drop policies one by one with error handling
  BEGIN
    DROP POLICY IF EXISTS "admin_access_all" ON profiles;
  EXCEPTION WHEN OTHERS THEN
    -- Policy doesn't exist or can't be dropped, continue
  END;
  
  BEGIN
    DROP POLICY IF EXISTS "admin_full_access" ON profiles;
  EXCEPTION WHEN OTHERS THEN
    -- Policy doesn't exist or can't be dropped, continue
  END;
  
  BEGIN
    DROP POLICY IF EXISTS "admin_manage_all_profiles" ON profiles;
  EXCEPTION WHEN OTHERS THEN
    -- Policy doesn't exist or can't be dropped, continue
  END;
  
  BEGIN
    DROP POLICY IF EXISTS "profiles_admin_access" ON profiles;
  EXCEPTION WHEN OTHERS THEN
    -- Policy doesn't exist or can't be dropped, continue
  END;
END $$;

-- Check if policies exist before creating them
DO $$ 
BEGIN
  -- Admin access policy
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' 
    AND policyname = 'admin_access_all_profiles'
  ) THEN
    CREATE POLICY "admin_access_all_profiles" 
    ON profiles
    FOR ALL 
    TO authenticated
    USING (
      role = 'admin'
    )
    WITH CHECK (
      role = 'admin'
    );
  END IF;

  -- User view own profile policy
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' 
    AND policyname = 'users_view_own_profile'
  ) THEN
    CREATE POLICY "users_view_own_profile" 
    ON profiles
    FOR SELECT 
    TO authenticated
    USING (
      id = auth.uid()
    );
  END IF;

  -- User update own profile policy
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' 
    AND policyname = 'users_update_own_profile'
  ) THEN
    CREATE POLICY "users_update_own_profile" 
    ON profiles
    FOR UPDATE 
    TO authenticated
    USING (
      id = auth.uid()
    )
    WITH CHECK (
      id = auth.uid()
    );
  END IF;

  -- All users view all profiles policy
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' 
    AND policyname = 'users_view_all_profiles'
  ) THEN
    CREATE POLICY "users_view_all_profiles" 
    ON profiles
    FOR SELECT 
    TO authenticated
    USING (true);
  END IF;
END $$;