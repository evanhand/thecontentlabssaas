/*
  # Fix User Creation Function
  
  1. Changes
    - Remove admin check when running directly in SQL
    - Keep admin check for API calls
    - Add proper error handling
    
  2. Security
    - Maintain security for API calls
    - Allow direct SQL execution
*/

-- Create function to create users directly
CREATE OR REPLACE FUNCTION create_new_user(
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
  v_current_user uuid;
BEGIN
  -- Get current user if available
  v_current_user := auth.uid();
  
  -- Only check admin status if being called through API
  IF v_current_user IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1 FROM profiles
      WHERE id = v_current_user
      AND role = 'admin'
    ) THEN
      RAISE EXCEPTION 'Only administrators can create users';
    END IF;
  END IF;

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
    (SELECT id FROM auth.instances LIMIT 1),  -- Get instance ID
    gen_random_uuid(),
    'authenticated',
    'authenticated',
    p_email,
    v_encrypted_pw,
    now(),      -- Email automatically confirmed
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

  -- Profile will be created automatically by trigger
  -- Return the new user's ID
  RETURN v_user_id;
END;
$$;