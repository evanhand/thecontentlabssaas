-- Drop all existing user creation functions and triggers
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users CASCADE;
DROP FUNCTION IF EXISTS handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS admin_create_user(text, text, user_role, text) CASCADE;
DROP FUNCTION IF EXISTS create_new_user(text, text, user_role, text) CASCADE;
DROP FUNCTION IF EXISTS create_user_manually(text, text, user_role, text) CASCADE;

-- Create single, simplified user creation function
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
  v_instance_id uuid;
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

  -- Create auth user with minimum required fields
  INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    is_sso_user,
    is_anonymous
  )
  VALUES (
    v_instance_id,
    v_user_id,
    'authenticated',
    'authenticated',
    p_email,
    public.crypt(p_password, public.gen_salt('bf')),
    now(),
    '{"provider": "email", "providers": ["email"]}'::jsonb,
    jsonb_build_object(
      'role', p_role::text,
      'full_name', p_full_name
    ),
    now(),
    now(),
    false,
    false
  );

  -- Create profile
  INSERT INTO profiles (
    id,
    email,
    role,
    full_name,
    created_at,
    updated_at
  )
  VALUES (
    v_user_id,
    p_email,
    p_role,
    p_full_name,
    now(),
    now()
  );

  -- Log successful creation
  INSERT INTO auth_audit_log (
    event_type,
    user_id,
    error_details,
    ip_address,
    user_agent
  )
  VALUES (
    'user_created',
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