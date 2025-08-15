/*
  # Fix Profile RLS Policies
  
  1. Changes
    - Recreate critical RLS policies to ensure they're properly applied
    - Add better error handling for missing profiles
    - Fix permission issues that occur after user deletion
    
  2. Security
    - Maintain proper access controls
    - Ensure policies don't cause infinite recursion
*/

-- Create check_user_role function if it doesn't exist
CREATE OR REPLACE FUNCTION check_user_role(user_id uuid, required_role user_role)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = user_id AND role = required_role
  );
$$;

-- Ensure RLS is enabled
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Recreate important policies with better error handling
DROP POLICY IF EXISTS "users_view_own_profile" ON profiles;
CREATE POLICY "users_view_own_profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());
  
DROP POLICY IF EXISTS "users_update_own_profile" ON profiles;
CREATE POLICY "users_update_own_profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Create admin access policy
DROP POLICY IF EXISTS "admin_access_all" ON profiles;
CREATE POLICY "admin_access_all"
  ON profiles
  FOR ALL
  TO authenticated
  USING (check_user_role(auth.uid(), 'admin'::user_role))
  WITH CHECK (check_user_role(auth.uid(), 'admin'::user_role));

-- Basic policy allowing any authenticated user to read profiles
DROP POLICY IF EXISTS "users_view_all_profiles" ON profiles;
CREATE POLICY "users_view_all_profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (true);

-- Create an error handling function for missing profiles
CREATE OR REPLACE FUNCTION handle_missing_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Check if the authenticated user has a profile
  IF NOT EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid()
  ) AND auth.uid() IS NOT NULL THEN
    -- Log the error
    INSERT INTO auth_error_log (
      event_type,
      error_message,
      metadata
    )
    VALUES (
      'missing_profile',
      'User authenticated but profile not found',
      jsonb_build_object(
        'user_id', auth.uid()
      )
    );
  END IF;
  
  RETURN NULL;
END;
$$;

-- Create trigger on profile access
DROP TRIGGER IF EXISTS handle_missing_profile_trigger ON profiles;
CREATE TRIGGER handle_missing_profile_trigger
  AFTER INSERT OR DELETE ON profiles
  FOR EACH STATEMENT
  EXECUTE FUNCTION handle_missing_profile();