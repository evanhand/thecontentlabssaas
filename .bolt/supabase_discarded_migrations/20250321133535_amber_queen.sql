-- Drop existing function
DROP FUNCTION IF EXISTS admin_create_user(text, text, user_role, text);

-- Create simplified user creation function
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

  -- Generate user ID
  v_user_id := gen_random_uuid();

  -- Generate encrypted password
  v_encrypted_pw := crypt(p_password, gen_salt('bf'));

  -- Create auth user with all required fields
  INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    last_sign_in_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    recovery_token
  )
  VALUES (
    v_instance_id,
    v_user_id,
    'authenticated',
    'authenticated',
    p_email,
    v_encrypted_pw,
    now(),
    now(),
    '{"provider": "email", "providers": ["email"]}'::jsonb,
    jsonb_build_object(
      'role', p_role::text,
      'full_name', p_full_name
    ),
    now(),
    now(),
    encode(gen_random_bytes(32), 'base64'),
    encode(gen_random_bytes(32), 'base64')
  );

  -- Create profile with exact schema match
  INSERT INTO profiles (
    id,              -- uuid NOT NULL
    role,            -- user_role NOT NULL
    full_name,       -- text NULL
    company,         -- text NULL
    avatar_url,      -- text NULL
    created_at,      -- timestamptz NULL
    updated_at,      -- timestamptz NULL
    email,           -- text NOT NULL
    sort_order,      -- integer NULL
    footage_upload_link,    -- text NULL
    footage_upload_enabled  -- boolean NULL
  )
  VALUES (
    v_user_id,
    p_role,
    p_full_name,
    NULL,  -- company
    NULL,  -- avatar_url
    now(), -- created_at
    now(), -- updated_at
    p_email,
    NULL,  -- sort_order
    NULL,  -- footage_upload_link
    false  -- footage_upload_enabled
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