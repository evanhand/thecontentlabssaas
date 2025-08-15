/*
  # Add Detailed Error Logging
  
  1. Changes
    - Add detailed error logging table
    - Add function to log detailed errors
    - Improve trigger error handling
    - Add constraint violation tracking
    
  2. Security
    - Only admins can view error logs
    - Secure error details
*/

-- Create detailed error log table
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

-- Only admins can view error logs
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

-- Function to log detailed errors
CREATE OR REPLACE FUNCTION log_detailed_error(
  p_event_type text,
  p_user_id uuid,
  p_error_code text,
  p_error_message text,
  p_error_details jsonb DEFAULT NULL,
  p_metadata jsonb DEFAULT NULL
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
    ip_address,
    user_agent
  )
  VALUES (
    p_event_type,
    p_user_id,
    p_error_code,
    p_error_message,
    p_error_details,
    p_metadata,
    current_setting('request.headers', true)::json->>'x-real-ip',
    current_setting('request.headers', true)::json->>'user-agent'
  );
END;
$$;

-- Improve profile creation trigger with detailed error logging
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_role user_role;
  v_error_details jsonb;
BEGIN
  -- Get and validate role from metadata
  BEGIN
    v_role := COALESCE(
      (NEW.raw_user_meta_data->>'role')::user_role,
      'client'::user_role
    );
  EXCEPTION WHEN OTHERS THEN
    -- Log role casting error
    v_error_details := jsonb_build_object(
      'attempted_role', NEW.raw_user_meta_data->>'role',
      'valid_roles', array_to_json(enum_range(NULL::user_role))
    );
    
    PERFORM log_detailed_error(
      'role_cast_error',
      NEW.id,
      SQLSTATE,
      SQLERRM,
      v_error_details,
      NEW.raw_user_meta_data
    );
    
    -- Default to client role
    v_role := 'client'::user_role;
  END;

  -- Create profile with validated role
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
    -- Log detailed profile creation error
    v_error_details := jsonb_build_object(
      'constraint_name', COALESCE(pg_constraint.conname, 'unknown'),
      'constraint_type', COALESCE(pg_constraint.contype, 'unknown'),
      'table_name', COALESCE(pg_class.relname, 'unknown'),
      'column_name', COALESCE(pg_attribute.attname, 'unknown')
    )
    FROM pg_constraint
    LEFT JOIN pg_class ON pg_class.oid = pg_constraint.conrelid
    LEFT JOIN pg_attribute ON pg_attribute.attrelid = pg_constraint.conrelid
    WHERE pg_constraint.conname = substring(SQLERRM from 'constraint "(.*?)"');

    PERFORM log_detailed_error(
      'profile_creation_error',
      NEW.id,
      SQLSTATE,
      SQLERRM,
      v_error_details,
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

  RETURN NEW;
END;
$$;

-- Drop and recreate trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Function to get recent error logs
CREATE OR REPLACE FUNCTION get_recent_error_logs(
  p_minutes integer DEFAULT 5,
  p_event_type text DEFAULT NULL
)
RETURNS TABLE (
  created_at timestamptz,
  event_type text,
  error_code text,
  error_message text,
  error_details jsonb,
  metadata jsonb
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    el.created_at,
    el.event_type,
    el.error_code,
    el.error_message,
    el.error_details,
    el.metadata
  FROM auth_error_log el
  WHERE el.created_at >= (now() - (p_minutes || ' minutes')::interval)
    AND (p_event_type IS NULL OR el.event_type = p_event_type)
  ORDER BY el.created_at DESC;
END;
$$;