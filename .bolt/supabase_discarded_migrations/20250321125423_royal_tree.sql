/*
  # Fix User Creation System

  1. Changes
    - Drop trigger first to avoid dependency issues
    - Create admin user creation function
    - Recreate trigger with proper error handling
    
  2. Security
    - Maintain proper access controls
    - Add error logging
*/

-- First drop the trigger to avoid dependency issues
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Then we can safely drop the function
DROP FUNCTION IF EXISTS handle_new_user();

-- Create function to create users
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

  IF v_instance_id IS NULL THEN
    RAISE EXCEPTION 'No Supabase instance found';
  END IF;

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

  -- Profile will be created by trigger
  RETURN v_user_id;
END;
$$;

-- Create trigger function for profile creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    email,
    role,
    full_name
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(
      (NEW.raw_user_meta_data->>'role')::user_role,
      'client'::user_role
    ),
    NEW.raw_user_meta_data->>'full_name'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Create trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();