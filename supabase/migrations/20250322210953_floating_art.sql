/*
  # Fix pgcrypto extension and token generation
  
  1. Changes
    - Enable pgcrypto extension in extensions schema
    - Update admin_create_user function to use proper token generation
    - Fix password encryption
    
  2. Security
    - Maintain existing security model
    - Use proper schema qualification
*/

-- Enable pgcrypto extension in extensions schema
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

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
SET search_path = auth, public
AS $$
DECLARE
  v_user_id uuid;
  v_instance_id uuid;
  v_role user_role;
  v_encrypted_password text;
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

  -- Cast role with error handling
  BEGIN
    v_role := p_role::user_role;
  EXCEPTION WHEN OTHERS THEN
    v_role := 'client'::user_role;
  END;

  -- Generate unique user ID
  v_user_id := gen_random_uuid();

  -- Encrypt password using Supabase's method
  v_encrypted_password := extensions.crypt(p_password, extensions.gen_salt('bf', 10));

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
    recovery_token,
    email_change_token_new,
    email_change_token_current
  )
  VALUES (
    v_instance_id,
    v_user_id,
    'authenticated',
    'authenticated',
    p_email,
    v_encrypted_password,
    now(), -- Auto-confirm email
    jsonb_build_object(
      'provider', 'email',
      'providers', ARRAY['email']
    ),
    jsonb_build_object(
      'role', v_role::text,
      'full_name', p_full_name
    ),
    now(),
    now(),
    encode(digest(gen_random_uuid()::text, 'sha256'), 'hex'),
    encode(digest(gen_random_uuid()::text, 'sha256'), 'hex'),
    encode(digest(gen_random_uuid()::text, 'sha256'), 'hex'),
    encode(digest(gen_random_uuid()::text, 'sha256'), 'hex')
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
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN v_user_id;

EXCEPTION WHEN OTHERS THEN
  -- Log error details
  INSERT INTO auth_error_log (
    event_type,
    error_code,
    error_message,
    error_details,
    metadata
  )
  VALUES (
    'user_creation_error',
    SQLSTATE,
    SQLERRM,
    jsonb_build_object(
      'email', p_email,
      'role', v_role,
      'full_name', p_full_name
    ),
    jsonb_build_object(
      'instance_id', v_instance_id,
      'user_id', v_user_id
    )
  );
  
  RAISE;
END;
$$;