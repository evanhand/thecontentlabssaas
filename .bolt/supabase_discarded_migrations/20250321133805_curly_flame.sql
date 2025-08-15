-- Enable pgcrypto extension in auth schema
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA auth;

-- Enable pgcrypto extension in public schema
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;

-- Drop and recreate the function to use schema-qualified gen_salt
DROP FUNCTION IF EXISTS admin_create_user(text, text, user_role, text);

CREATE OR REPLACE FUNCTION admin_create_user(
  p_email text,
  p_password text,
  p_role user_role DEFAULT 'client'::user_role,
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
BEGIN
  -- Get instance ID first
  SELECT id INTO v_instance_id 
  FROM auth.instances 
  LIMIT 1;

  IF v_instance_id IS NULL THEN
    RAISE EXCEPTION 'No Supabase instance found';
  END IF;

  -- Check if email exists
  IF EXISTS (
    SELECT 1 FROM auth.users WHERE email = p_email
  ) THEN
    RAISE EXCEPTION 'User with email % already exists', p_email;
  END IF;

  -- Generate user ID
  v_user_id := gen_random_uuid();

  -- Generate encrypted password using schema-qualified gen_salt
  v_encrypted_pw := public.crypt(p_password, public.gen_salt('bf'));

  -- Create auth user with ALL required fields
  INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    email_change,
    email_change_token_new,
    recovery_token,
    last_sign_in_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    phone,
    phone_confirmed_at,
    phone_change,
    phone_change_token,
    phone_change_sent_at,
    confirmed_at,
    email_change_token_current,
    email_change_confirm_status,
    banned_until,
    reauthentication_token,
    reauthentication_sent_at,
    is_super_admin,
    is_sso_user,
    deleted_at,
    is_anonymous
  )
  VALUES (
    v_instance_id,
    v_user_id,
    'authenticated',
    'authenticated',
    p_email,
    v_encrypted_pw,
    now(),
    p_email,
    public.encode(public.gen_random_bytes(32), 'base64'),
    public.encode(public.gen_random_bytes(32), 'base64'),
    now(),
    '{"provider": "email", "providers": ["email"]}'::jsonb,
    jsonb_build_object(
      'role', p_role::text,
      'full_name', p_full_name
    ),
    now(),
    now(),
    public.encode(public.gen_random_bytes(32), 'base64'),
    NULL,  -- phone
    NULL,  -- phone_confirmed_at
    NULL,  -- phone_change
    NULL,  -- phone_change_token
    NULL,  -- phone_change_sent_at
    now(), -- confirmed_at
    NULL,  -- email_change_token_current
    0,     -- email_change_confirm_status
    NULL,  -- banned_until
    NULL,  -- reauthentication_token
    NULL,  -- reauthentication_sent_at
    false, -- is_super_admin
    false, -- is_sso_user
    NULL,  -- deleted_at
    false  -- is_anonymous
  );

  -- Create profile
  INSERT INTO profiles (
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
  -- Log error details
  INSERT INTO auth_error_log (
    event_type,
    error_code,
    error_message,
    error_details,
    ip_address,
    user_agent
  )
  VALUES (
    'user_creation_error',
    SQLSTATE,
    SQLERRM,
    jsonb_build_object(
      'attempted_values', jsonb_build_object(
        'email', p_email,
        'role', p_role,
        'full_name', p_full_name
      ),
      'instance_id', v_instance_id
    ),
    current_setting('request.headers', true)::json->>'x-real-ip',
    current_setting('request.headers', true)::json->>'user-agent'
  );
  
  RAISE;
END;
$$;