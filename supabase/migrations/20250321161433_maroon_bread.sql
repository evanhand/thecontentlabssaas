-- Enable pgcrypto in both schemas
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA auth;

-- Drop existing function to recreate
DROP FUNCTION IF EXISTS admin_create_user(text, text, text, text);

-- Create improved user creation function
CREATE OR REPLACE FUNCTION admin_create_user(
  p_email text,
  p_password text,
  p_role text,
  p_full_name text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = auth, public
AS $$
DECLARE
  v_user_id uuid;
  v_instance_id uuid;
  v_role user_role;
BEGIN
  -- Get instance ID
  SELECT id INTO v_instance_id 
  FROM auth.instances 
  LIMIT 1;

  IF v_instance_id IS NULL THEN
    RAISE EXCEPTION 'No Supabase instance found';
  END IF;

  -- Cast role with error handling
  BEGIN
    v_role := p_role::user_role;
  EXCEPTION WHEN OTHERS THEN
    v_role := 'client'::user_role;
  END;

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
    confirmation_token,
    recovery_token
  )
  VALUES (
    v_instance_id,
    v_user_id,
    'authenticated',
    'authenticated',
    p_email,
    auth.crypt(p_password, auth.gen_salt('bf')), -- Use schema-qualified function calls
    now(),
    '{"provider": "email", "providers": ["email"]}'::jsonb,
    jsonb_build_object(
      'role', v_role::text,
      'full_name', p_full_name
    ),
    now(),
    now(),
    auth.encode(auth.gen_random_bytes(32), 'base64'),
    auth.encode(auth.gen_random_bytes(32), 'base64')
  );

  -- Create profile
  INSERT INTO public.profiles (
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
    v_role,
    p_full_name,
    now(),
    now()
  );

  RETURN v_user_id;
END;
$$;

-- Ensure default instance exists
INSERT INTO auth.instances (
  id,
  uuid,
  raw_base_config,
  created_at,
  updated_at
)
SELECT 
  gen_random_uuid(),
  gen_random_uuid(),
  '{"site_url": "https://jzhpazqyoceojfvjhpoo.supabase.co", "jwt_exp": 3600}'::jsonb,
  now(),
  now()
WHERE NOT EXISTS (
  SELECT 1 FROM auth.instances LIMIT 1
);