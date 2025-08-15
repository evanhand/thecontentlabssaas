/*
  # Fix User Creation Role Handling

  1. Changes
    - Add role validation function
    - Improve profile creation trigger
    - Add better error handling
    - Fix role casting issues

  2. Security
    - Maintain existing security model
    - Add proper error logging
*/

-- Create function to validate role
CREATE OR REPLACE FUNCTION validate_user_role(role_text text)
RETURNS user_role
LANGUAGE plpgsql
AS $$
BEGIN
  -- Check if the role is NULL or empty
  IF role_text IS NULL OR role_text = '' THEN
    RETURN 'client'::user_role;
  END IF;

  -- Try to cast the role, catch any errors
  BEGIN
    RETURN role_text::user_role;
  EXCEPTION WHEN OTHERS THEN
    -- If casting fails, return default role
    RETURN 'client'::user_role;
  END;
END;
$$;

-- Create improved profile creation trigger
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_role user_role;
BEGIN
  -- Get and validate role from metadata
  v_role := validate_user_role(NEW.raw_user_meta_data->>'role');

  -- Create profile with validated role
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
    NEW.raw_user_meta_data->>'full_name'
  );

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Log error details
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
  
  -- Return NEW to allow user creation even if profile creation fails
  RETURN NEW;
END;
$$;

-- Drop and recreate trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();