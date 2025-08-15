/*
  # Fix Email Confirmation for New Users

  1. Changes
    - Add trigger to automatically confirm email for new users
    - Update user creation to properly set confirmation status
    - Fix email confirmation fields
    
  2. Security
    - Maintain existing security model
    - Ensure users can log in immediately
*/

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
  -- Set email as confirmed immediately
  UPDATE auth.users
  SET 
    email_confirmed_at = now(),
    confirmed_at = now(),
    last_sign_in_at = now(),
    confirmation_sent_at = now(),
    is_sso_user = false,
    email_change_token_current = encode(extensions.gen_random_bytes(32), 'base64'),
    email_change_confirm_status = 0,
    banned_until = null,
    reauthentication_token = encode(extensions.gen_random_bytes(32), 'base64'),
    is_super_admin = false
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