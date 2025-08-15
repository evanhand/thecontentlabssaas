-- Drop existing function
DROP FUNCTION IF EXISTS admin_create_user(text, text, text, text);

-- Create improved user creation function with transaction control
CREATE OR REPLACE FUNCTION admin_create_user(
  p_email text,
  p_password text,
  p_role text,
  p_full_name text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, extensions
AS $$
DECLARE
  v_user_id uuid;
  v_instance_id uuid;
  v_role user_role;
BEGIN
  -- Start transaction
  BEGIN
    -- Get instance ID
    SELECT id INTO v_instance_id 
    FROM auth.instances 
    LIMIT 1;

    IF v_instance_id IS NULL THEN
      RAISE EXCEPTION 'No Supabase instance found';
    END IF;

    -- Check if email exists in auth.users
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
      extensions.crypt(p_password, extensions.gen_salt('bf')),
      now(),
      '{"provider": "email", "providers": ["email"]}'::jsonb,
      jsonb_build_object(
        'role', v_role::text,
        'full_name', p_full_name
      ),
      now(),
      now(),
      encode(extensions.gen_random_bytes(32), 'base64'),
      encode(extensions.gen_random_bytes(32), 'base64')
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

    -- If we get here, both inserts succeeded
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
          'role', v_role,
          'full_name', p_full_name
        ),
        'instance_id', v_instance_id,
        'user_id', v_user_id
      ),
      current_setting('request.headers', true)::json->>'x-real-ip',
      current_setting('request.headers', true)::json->>'user-agent'
    );
    
    RAISE; -- Re-raise the error
  END;
END;
$$;