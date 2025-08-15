/*
  # Fix User Creation Function
  
  1. Changes
    - Fix error with v_role variable reference
    - Improve error handling and logging
    - Add proper variable declarations
    
  2. Security
    - Maintain security definer
    - Keep proper error logging
*/

-- Create function to manually add users
CREATE OR REPLACE FUNCTION create_user_manually(
  p_email text,
  p_password text,
  p_role user_role DEFAULT 'client',
  p_full_name text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_user_id uuid;
  v_encrypted_pw text;
BEGIN
  -- Check if email already exists
  IF EXISTS (
    SELECT 1 FROM auth.users WHERE email = p_email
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
    '00000000-0000-0000-0000-000000000000',
    gen_random_uuid(),
    'authenticated',
    'authenticated',
    p_email,
    v_encrypted_pw,
    now(),      -- Email automatically confirmed
    now(),
    now(),
    '{"provider": "email", "providers": ["email"]}'::jsonb,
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

  -- Create profile
  INSERT INTO public.profiles (
    id,
    email,
    role,
    full_name
  )
  VALUES (
    v_user_id,
    p_email,
    p_role,
    p_full_name
  );

  RETURN v_user_id;

EXCEPTION WHEN OTHERS THEN
  -- Log error without referencing undefined variable
  PERFORM log_auth_error(
    p_email,
    SQLERRM,
    jsonb_build_object(
      'error_detail', SQLSTATE,
      'role', p_role,
      'metadata', jsonb_build_object(
        'full_name', p_full_name
      )
    )
  );
  RAISE;
END;
$$;

-- Create or replace error logging function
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