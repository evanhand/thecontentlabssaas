/*
  # Add Manual User Creation Function
  
  1. Changes
    - Add function to create users with proper error handling
    - Add detailed error logging
    - Ensure proper role assignment
    
  2. Security
    - Only admins can create users
    - Proper password hashing
    - Detailed error tracking
*/

-- Create function to manually create users
CREATE OR REPLACE FUNCTION admin_create_user(
  p_email text,
  p_password text,
  p_role user_role DEFAULT 'client',
  p_full_name text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_encrypted_pw text;
  v_instance_id uuid;
  v_error_details jsonb;
BEGIN
  -- Only allow admins to create users
  IF NOT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Only administrators can create users';
  END IF;

  -- Get instance ID
  SELECT id INTO v_instance_id 
  FROM auth.instances 
  LIMIT 1;

  -- Check if email exists
  IF EXISTS (
    SELECT 1 FROM auth.users 
    WHERE email = p_email
  ) THEN
    RAISE EXCEPTION 'User with email % already exists', p_email;
  END IF;

  -- Generate encrypted password
  v_encrypted_pw := crypt(p_password, gen_salt('bf'));

  -- Create auth user
  INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    recovery_sent_at,
    last_sign_in_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    email_change,
    email_change_token_new,
    recovery_token
  )
  VALUES (
    v_instance_id,
    gen_random_uuid(),
    'authenticated',
    'authenticated',
    p_email,
    v_encrypted_pw,
    now(),
    now(),
    now(),
    jsonb_build_object(
      'provider', 'email',
      'providers', ARRAY['email']
    ),
    jsonb_build_object(
      'role', p_role,
      'full_name', p_full_name
    ),
    now(),
    now(),
    encode(gen_random_bytes(32), 'base64'),
    p_email,
    encode(gen_random_bytes(32), 'base64'),
    encode(gen_random_bytes(32), 'base64')
  )
  RETURNING id INTO v_user_id;

  -- Log successful creation
  INSERT INTO auth_audit_log (
    event_type,
    user_id,
    error_details,
    ip_address,
    user_agent
  )
  VALUES (
    'admin_user_creation',
    v_user_id,
    jsonb_build_object(
      'created_by', auth.uid(),
      'role', p_role,
      'email', p_email
    ),
    current_setting('request.headers', true)::json->>'x-real-ip',
    current_setting('request.headers', true)::json->>'user-agent'
  );

  RETURN v_user_id;

EXCEPTION WHEN OTHERS THEN
  -- Log error details
  v_error_details := jsonb_build_object(
    'error_code', SQLSTATE,
    'error_message', SQLERRM,
    'attempted_values', jsonb_build_object(
      'email', p_email,
      'role', p_role,
      'full_name', p_full_name
    )
  );

  INSERT INTO auth_audit_log (
    event_type,
    error_details,
    ip_address,
    user_agent
  )
  VALUES (
    'admin_user_creation_error',
    v_error_details,
    current_setting('request.headers', true)::json->>'x-real-ip',
    current_setting('request.headers', true)::json->>'user-agent'
  );

  RAISE;
END;
$$;