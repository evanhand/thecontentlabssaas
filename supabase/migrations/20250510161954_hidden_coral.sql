-- Check if policies exist before dropping them
DO $$ 
BEGIN
  -- Check if admin_access_all_profiles policy exists before trying to drop it
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' 
    AND policyname = 'admin_access_all_profiles'
  ) THEN
    DROP POLICY "admin_access_all_profiles" ON profiles;
  END IF;
  
  -- Check for other policies that might exist
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' 
    AND policyname = 'users_view_own_profile'
  ) THEN
    DROP POLICY "users_view_own_profile" ON profiles;
  END IF;
  
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' 
    AND policyname = 'users_update_own_profile'
  ) THEN
    DROP POLICY "users_update_own_profile" ON profiles;
  END IF;
  
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' 
    AND policyname = 'users_view_all_profiles'
  ) THEN
    DROP POLICY "users_view_all_profiles" ON profiles;
  END IF;
END $$;

-- Create new non-recursive admin policy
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

-- Create policy for users to view their own profile
CREATE POLICY "users_view_own_profile" 
ON profiles
FOR SELECT 
TO authenticated
USING (
  id = auth.uid()
);

-- Create policy for users to update their own profile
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

-- Create policy for all users to view all profiles
CREATE POLICY "users_view_all_profiles" 
ON profiles
FOR SELECT 
TO authenticated
USING (true);

-- Create function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;