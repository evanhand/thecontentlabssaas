-- Drop existing trigger and function
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();

-- Create improved trigger function that won't fail
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_role user_role;
  v_error_details jsonb;
BEGIN
  -- Log start of profile creation
  INSERT INTO auth_error_log (
    event_type,
    user_id,
    error_message
  ) VALUES (
    'profile_creation_started',
    NEW.id,
    'Starting profile creation'
  );

  -- Get role with error handling
  BEGIN
    v_role := COALESCE(
      (NEW.raw_user_meta_data->>'role')::user_role,
      'client'::user_role
    );
  EXCEPTION WHEN OTHERS THEN
    -- Log role error but continue with default
    INSERT INTO auth_error_log (
      event_type,
      user_id,
      error_code,
      error_message,
      error_details
    ) VALUES (
      'role_validation_error',
      NEW.id,
      SQLSTATE,
      SQLERRM,
      jsonb_build_object(
        'attempted_role', NEW.raw_user_meta_data->>'role',
        'defaulting_to', 'client'
      )
    );
    v_role := 'client'::user_role;
  END;

  -- Create profile with error handling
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
    INSERT INTO auth_error_log (
      event_type,
      user_id,
      error_message
    ) VALUES (
      'profile_creation_success',
      NEW.id,
      'Profile created successfully'
    );

  EXCEPTION WHEN OTHERS THEN
    -- Log error but don't re-raise
    INSERT INTO auth_error_log (
      event_type,
      user_id,
      error_code,
      error_message,
      error_details
    ) VALUES (
      'profile_creation_error',
      NEW.id,
      SQLSTATE,
      SQLERRM,
      jsonb_build_object(
        'attempted_values', jsonb_build_object(
          'id', NEW.id,
          'email', NEW.email,
          'role', v_role,
          'full_name', NEW.raw_user_meta_data->>'full_name'
        )
      )
    );
  END;

  -- Always return NEW to allow user creation to succeed
  RETURN NEW;
END;
$$;

-- Recreate trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();