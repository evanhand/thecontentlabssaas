/*
  # Add Auth Error Logging
  
  1. Changes
    - Add error logging table
    - Add error logging functions
    - Add proper error handling to user creation
    
  2. Security
    - Only admins can view logs
    - Secure error handling
*/

-- Create error detail logging table if it doesn't exist
CREATE TABLE IF NOT EXISTS auth_error_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  user_id uuid REFERENCES auth.users ON DELETE SET NULL,
  error_code text,
  error_message text,
  error_details jsonb,
  metadata jsonb,
  created_at timestamptz DEFAULT now(),
  ip_address text,
  user_agent text
);

-- Enable RLS
ALTER TABLE auth_error_log ENABLE ROW LEVEL SECURITY;

-- Drop existing policy if it exists
DROP POLICY IF EXISTS "Admins can view error logs" ON auth_error_log;

-- Create policy for admin access
CREATE POLICY "Admins can view error logs"
  ON auth_error_log
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Create improved user creation trigger
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_role user_role;
  v_error_details jsonb;
BEGIN
  -- Validate role with detailed error logging
  BEGIN
    v_role := COALESCE(
      (NEW.raw_user_meta_data->>'role')::user_role,
      'client'::user_role
    );
  EXCEPTION WHEN OTHERS THEN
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
        'valid_roles', array_to_json(enum_range(NULL::user_role))
      )
    );
    -- Default to client role on error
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
  EXCEPTION WHEN OTHERS THEN
    -- Log detailed error information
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
        'constraint_name', CASE 
          WHEN SQLERRM LIKE '%violates unique constraint%' 
          THEN substring(SQLERRM from 'constraint "(.*?)"')
          ELSE NULL
        END,
        'attempted_values', jsonb_build_object(
          'id', NEW.id,
          'email', NEW.email,
          'role', v_role,
          'full_name', NEW.raw_user_meta_data->>'full_name'
        )
      )
    );
    -- Re-raise the error
    RAISE;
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

-- Function to check error logs
CREATE OR REPLACE FUNCTION check_recent_auth_errors(
  minutes integer DEFAULT 5
)
RETURNS TABLE (
  created_at timestamptz,
  event_type text,
  error_code text,
  error_message text,
  error_details jsonb
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    e.created_at,
    e.event_type,
    e.error_code,
    e.error_message,
    e.error_details
  FROM auth_error_log e
  WHERE e.created_at >= (now() - (minutes || ' minutes')::interval)
  ORDER BY e.created_at DESC;
END;
$$;