/*
  # Fix User Creation Process

  1. Changes
    - Add providers column if it doesn't exist
    - Set proper defaults for all required fields
    - Update trigger function to handle all required fields
    - Fix email confirmation and metadata

  2. Security
    - Maintain existing security model
    - Ensure proper data initialization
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
    -- Add the column
    ALTER TABLE auth.users 
    ADD COLUMN providers text[] DEFAULT ARRAY['email']::text[];

    -- Update any existing rows to have the default value
    UPDATE auth.users 
    SET providers = ARRAY['email']::text[]
    WHERE providers IS NULL;

    -- Make the column NOT NULL
    ALTER TABLE auth.users 
    ALTER COLUMN providers SET NOT NULL;
  END IF;
END $$;

-- Drop existing trigger and function
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();

-- Create improved trigger function
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Set email as confirmed and update all required fields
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
    ),
    raw_user_meta_data = CASE 
      WHEN NEW.raw_user_meta_data IS NULL THEN 
        jsonb_build_object(
          'role', 'client',
          'provider', 'email'
        )
      ELSE 
        jsonb_set(
          jsonb_set(
            NEW.raw_user_meta_data,
            '{provider}',
            '"email"'
          ),
          '{role}',
          COALESCE(NEW.raw_user_meta_data->'role', '"client"')
        )
    END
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