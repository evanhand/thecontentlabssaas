-- First check if policies exist before dropping them
DO $$ 
DECLARE
  policy_exists boolean;
BEGIN
  -- Check if admin_access_all_profiles policy exists
  SELECT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' 
    AND policyname = 'admin_access_all_profiles'
  ) INTO policy_exists;
  
  IF NOT policy_exists THEN
    -- Create the policy since it doesn't exist
    EXECUTE 'CREATE POLICY "admin_access_all_profiles" 
    ON profiles
    FOR ALL 
    TO authenticated
    USING (
      role = ''admin''
    )
    WITH CHECK (
      role = ''admin''
    )';
  ELSE
    RAISE NOTICE 'Policy admin_access_all_profiles already exists, skipping creation';
  END IF;
  
  -- Check for users_view_all_profiles policy
  SELECT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' 
    AND policyname = 'users_view_all_profiles'
  ) INTO policy_exists;
  
  IF NOT policy_exists THEN
    EXECUTE 'CREATE POLICY "users_view_all_profiles" 
    ON profiles
    FOR SELECT 
    TO authenticated
    USING (true)';
  END IF;
  
  -- Check for users_update_own_profile policy
  SELECT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' 
    AND policyname = 'users_update_own_profile'
  ) INTO policy_exists;
  
  IF NOT policy_exists THEN
    EXECUTE 'CREATE POLICY "users_update_own_profile" 
    ON profiles
    FOR UPDATE 
    TO authenticated
    USING (
      id = auth.uid()
    )
    WITH CHECK (
      id = auth.uid()
    )';
  END IF;
  
  -- Check for users_update_social_media_usernames policy
  SELECT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' 
    AND policyname = 'users_update_social_media_usernames'
  ) INTO policy_exists;
  
  IF NOT policy_exists THEN
    EXECUTE 'CREATE POLICY "users_update_social_media_usernames"
      ON profiles
      FOR UPDATE
      TO authenticated
      USING (id = auth.uid())
      WITH CHECK (id = auth.uid())';
  END IF;
  
  -- Check if is_admin function exists
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'is_admin'
  ) THEN
    EXECUTE 'CREATE FUNCTION is_admin()
    RETURNS boolean AS $func$
    BEGIN
      RETURN EXISTS (
        SELECT 1 FROM profiles
        WHERE id = auth.uid()
        AND role = ''admin''
      );
    END;
    $func$ LANGUAGE plpgsql SECURITY DEFINER';
  END IF;
END $$;