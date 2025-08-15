-- Drop existing function
DROP FUNCTION IF EXISTS admin_create_user(text, text, text, text);

-- Create or update instance
DO $$
DECLARE
  v_instance_id uuid;
BEGIN
  -- Check if we have any instances
  SELECT id INTO v_instance_id
  FROM auth.instances
  LIMIT 1;

  -- If no instance exists, create one
  IF v_instance_id IS NULL THEN
    INSERT INTO auth.instances (
      id,
      uuid,
      raw_base_config,
      created_at,
      updated_at
    )
    VALUES (
      gen_random_uuid(),
      gen_random_uuid(),
      '{"site_url": "https://jzhpazqyoceojfvjhpoo.supabase.co", "jwt_exp": 3600}'::jsonb,
      now(),
      now()
    )
    RETURNING id INTO v_instance_id;
  END IF;
END $$;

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
SET search_path = public, auth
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

  -- Cast role to user_role type with error handling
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
    crypt(p_password, gen_salt('bf')),
    now(),
    '{"provider": "email", "providers": ["email"]}'::jsonb,
    jsonb_build_object(
      'role', v_role::text,
      'full_name', p_full_name
    ),
    now(),
    now(),
    encode(gen_random_bytes(32), 'base64'),
    encode(gen_random_bytes(32), 'base64')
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