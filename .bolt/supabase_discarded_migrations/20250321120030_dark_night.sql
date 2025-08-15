/*
  # Fix User Creation System
  
  1. Changes
    - Fix profile creation trigger to handle null metadata
    - Add better error handling
    - Fix role casting
    
  2. Security
    - Maintain proper role assignment
    - Add error logging
*/

-- Create or replace the profile creation trigger with better error handling
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
DECLARE
  v_role user_role;
  v_full_name text;
BEGIN
  -- Get role from metadata with proper null handling and default
  BEGIN
    v_role := COALESCE(
      (NEW.raw_user_meta_data->>'role')::user_role,
      'client'::user_role
    );
  EXCEPTION WHEN OTHERS THEN
    -- If role casting fails, default to client
    v_role := 'client'::user_role;
  END;

  -- Get full name with null handling
  v_full_name := NEW.raw_user_meta_data->>'full_name';

  -- Create profile with safe values
  INSERT INTO public.profiles (
    id,
    email,
    role,
    full_name
  )
  VALUES (
    NEW.id,
    NEW.email,
    v_role,
    v_full_name
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Log error but don't prevent user creation
  INSERT INTO auth_audit_log (
    event_type,
    user_id,
    ip_address,
    user_agent
  ) VALUES (
    'profile_creation_error',
    NEW.id,
    current_setting('request.headers', true)::json->>'x-real-ip',
    current_setting('request.headers', true)::json->>'user-agent'
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Recreate trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();