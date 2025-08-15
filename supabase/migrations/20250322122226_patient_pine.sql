-- Drop existing trigger first
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create improved trigger function with better error handling
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Create profile with role from metadata
  BEGIN
    INSERT INTO public.profiles (
      id,
      email,
      role,
      full_name,
      created_at,
      updated_at
    )
    VALUES (
      NEW.id,
      NEW.email,
      COALESCE(
        (NEW.raw_user_meta_data->>'role')::user_role,
        'client'::user_role
      ),
      NEW.raw_user_meta_data->>'full_name',
      now(),
      now()
    );
  EXCEPTION WHEN OTHERS THEN
    -- Log the error but don't prevent user creation
    INSERT INTO auth_error_log (
      event_type,
      user_id,
      error_code,
      error_message,
      error_details
    )
    VALUES (
      'profile_creation_error',
      NEW.id,
      SQLSTATE,
      SQLERRM,
      jsonb_build_object(
        'user_id', NEW.id,
        'email', NEW.email,
        'metadata', NEW.raw_user_meta_data
      )
    );
  END;

  RETURN NEW;
END;
$$;

-- Recreate trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();