/*
  # Remove User Creation Functions
  
  1. Changes
    - Drop all functions related to user creation
    - Drop all triggers related to user creation
    - Keep existing users and data intact
    
  2. Security
    - Maintain existing RLS policies
    - Keep audit logging
*/

-- Drop all user creation functions and triggers
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users CASCADE;
DROP FUNCTION IF EXISTS handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS admin_create_user(text, text, user_role, text) CASCADE;
DROP FUNCTION IF EXISTS create_new_user(text, text, user_role, text) CASCADE;
DROP FUNCTION IF EXISTS create_user_manually(text, text, user_role, text) CASCADE;

-- Keep error logging function for other purposes
CREATE OR REPLACE FUNCTION log_auth_error(
  p_event_type text,
  p_error_code text,
  p_error_message text,
  p_error_details jsonb DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO auth_error_log (
    event_type,
    error_code,
    error_message,
    error_details,
    ip_address,
    user_agent
  )
  VALUES (
    p_event_type,
    p_error_code,
    p_error_message,
    p_error_details,
    current_setting('request.headers', true)::json->>'x-real-ip',
    current_setting('request.headers', true)::json->>'user-agent'
  );
END;
$$;