/*
  # Fix auth schema for signUp
  
  1. Changes
    - Add providers column to auth.users if it doesn't exist
    - Update trigger to properly set providers and metadata
    - Fix email confirmation handling
*/

-- Add providers column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'auth'
    AND table_name = 'users'
    AND column_name = 'providers'
  ) THEN
    ALTER TABLE auth.users ADD COLUMN providers text[] DEFAULT ARRAY['email']::text[];
  END IF;
END $$;

-- Drop existing trigger first
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();

-- Create trigger function for profile creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Set email as confirmed and update provider info
  UPDATE auth.users
  SET 
    email_confirmed_at = now(),
    last_sign_in_at = now(),
    confirmation_sent_at = now(),
    is_sso_user = false,
    email_change_token_current = encode(extensions.gen_random_bytes(32), 'base64'),
    email_change_confirm_status = 0,
    banned_until = null,
    reauthentication_token = encode(extensions.gen_random_bytes(32), 'base64'),
    is_super_admin = false,
    providers = ARRAY['email']::text[],
    raw_app_meta_data = jsonb_build_object(
      'provider', 'email',
      'providers', ARRAY['email']
    )
  WHERE id = NEW.id;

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
    NEW.id,
    NEW.email,
    COALESCE(
      (NEW.raw_user_meta_data->>'role')::user_role,
      'client'::user_role
    ),
    NEW.raw_user_meta_data->>'full_name',
    now(),
    now()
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