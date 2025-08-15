/*
  # Improve Error Logging and Fix Permissions
  
  1. Changes
    - Add more detailed error logging
    - Fix potential permission issues
    - Add explicit error conditions
    - Log raw input data for debugging
*/

-- Create improved error logging function
CREATE OR REPLACE FUNCTION log_user_creation_error(
  p_user_id uuid,
  p_error_code text,
  p_error_message text,
  p_context jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO auth_error_log (
    event_type,
    user_id,
    error_code,
    error_message,
    error_details,
    metadata,
    created_at
  )
  VALUES (
    'user_creation_error',
    p_user_id,
    p_error_code,
    p_error_message,
    p_context,
    current_setting('request.jwt.claims', true)::jsonb,
    now()
  );
END;
$$;

-- Create debug version of handle_new_user with detailed logging
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_role user_role;
  v_context jsonb;
BEGIN
  -- Log the incoming data
  v_context := jsonb_build_object(
    'raw_user_meta_data', NEW.raw_user_meta_data,
    'email', NEW.email,
    'id', NEW.id
  );

  PERFORM log_user_creation_error(
    NEW.id,
    'DEBUG',
    'Starting user creation',
    v_context
  );

  -- Validate and set role
  BEGIN
    v_role := COALESCE(
      (NEW.raw_user_meta_data->>'role')::user_role,
      'client'::user_role
    );
  EXCEPTION WHEN OTHERS THEN
    PERFORM log_user_creation_error(
      NEW.id,
      SQLSTATE,
      'Role validation failed: ' || SQLERRM,
      v_context
    );
    -- Default to client role
    v_role := 'client'::user_role;
  END;

  -- Create profile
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

    -- Log success
    PERFORM log_user_creation_error(
      NEW.id,
      'SUCCESS',
      'Profile created successfully',
      jsonb_build_object(
        'role', v_role,
        'email', NEW.email
      )
    );

  EXCEPTION WHEN OTHERS THEN
    -- Log the full error context
    PERFORM log_user_creation_error(
      NEW.id,
      SQLSTATE,
      'Profile creation failed: ' || SQLERRM,
      jsonb_build_object(
        'attempted_values', jsonb_build_object(
          'id', NEW.id,
          'email', NEW.email,
          'role', v_role,
          'full_name', NEW.raw_user_meta_data->>'full_name'
        ),
        'constraint_name', CASE 
          WHEN SQLERRM LIKE '%violates unique constraint%' 
          THEN substring(SQLERRM from 'constraint "(.*?)"')
          ELSE NULL
        END,
        'raw_error', SQLERRM,
        'raw_user_meta_data', NEW.raw_user_meta_data
      )
    );
    RAISE; -- Re-raise the error to prevent profile creation
  END;

  RETURN NEW;
END;
$$;

-- Drop and recreate trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();