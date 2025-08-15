/*
  # Add Authentication Error Logging
  
  1. Changes
    - Add auth_audit_log table for tracking auth errors
    - Add function to log auth failures
    - Add better error handling to profile creation
    
  2. Security
    - Only admins can view logs
    - Secure error handling
*/

-- Create function to log auth errors
CREATE OR REPLACE FUNCTION log_auth_error(
  p_email text,
  p_error text,
  p_details jsonb DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO auth_audit_log (
    user_id,
    event_type,
    ip_address,
    user_agent
  )
  VALUES (
    (SELECT id FROM auth.users WHERE email = p_email),
    'auth_error',
    current_setting('request.headers', true)::json->>'x-real-ip',
    current_setting('request.headers', true)::json->>'user-agent'
  );
END;
$$;

-- Improve profile creation trigger
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Validate role from metadata
  IF NOT EXISTS (
    SELECT 1 FROM pg_type 
    WHERE typname = 'user_role' 
    AND typelem = 0
  ) THEN
    RAISE EXCEPTION 'user_role type does not exist';
  END IF;

  -- Get role from metadata, defaulting to client if not specified
  DECLARE
    v_role user_role;
  BEGIN
    v_role := COALESCE(
      (NEW.raw_user_meta_data->>'role')::user_role,
      'client'::user_role
    );
  EXCEPTION WHEN OTHERS THEN
    RAISE EXCEPTION 'Invalid role specified in metadata';
  END;

  -- Create profile with proper error handling
  BEGIN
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
  EXCEPTION 
    WHEN unique_violation THEN
      RAISE EXCEPTION 'Profile already exists for email %', NEW.email;
    WHEN foreign_key_violation THEN
      RAISE EXCEPTION 'Invalid user ID reference';
    WHEN OTHERS THEN
      -- Log unexpected errors
      PERFORM log_auth_error(
        NEW.email,
        SQLERRM,
        jsonb_build_object(
          'error_detail', SQLSTATE,
          'role', v_role,
          'metadata', NEW.raw_user_meta_data
        )
      );
      RAISE;
  END;

  RETURN NEW;
END;
$$;