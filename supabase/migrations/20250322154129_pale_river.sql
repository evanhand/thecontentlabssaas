/*
  # Fix pgcrypto setup and user creation

  1. Changes
    - Enable pgcrypto extension in public schema
    - Update admin_create_user function to use proper schema references
    - Fix password encryption
    
  2. Security
    - Maintain existing security model
    - Use proper schema qualification
*/

-- Enable pgcrypto extension in public schema
CREATE EXTENSION IF NOT EXISTS pgcrypto SCHEMA public;

-- Drop existing function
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
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_instance_id uuid;
  v_role user_role;
  v_salt text;
  v_encrypted_pw text;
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

  -- Generate salt and encrypt password using public schema functions
  v_salt := public.gen_salt('bf');
  v_encrypted_pw := public.crypt(p_password, v_salt);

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
    updated_at
  )
  VALUES (
    v_instance_id,
    v_user_id,
    'authenticated',
    'authenticated',
    p_email,
    v_encrypted_pw,
    now(),
    '{"provider": "email", "providers": ["email"]}'::jsonb,
    jsonb_build_object(
      'role', v_role::text,
      'full_name', p_full_name
    ),
    now(),
    now()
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