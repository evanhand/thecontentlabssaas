/*
  # Remove admin_create_user and update trigger
  
  1. Changes
    - Drop admin_create_user function
    - Drop and recreate trigger if it exists
    - Update trigger function with better error handling
    
  2. Security
    - Maintain existing security model
    - Ensure proper profile creation
*/

-- Drop the admin_create_user function since we're using Supabase auth
DROP FUNCTION IF EXISTS admin_create_user(text, text, text, text);

-- Drop existing trigger first
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create or replace trigger function to handle new user creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Create profile with role from metadata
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
EXCEPTION WHEN OTHERS THEN
  -- Log error but don't prevent user creation
  INSERT INTO auth_error_log (
    event_type,
    error_code,
    error_message,
    error_details
  )
  VALUES (
    'profile_creation_error',
    SQLSTATE,
    SQLERRM,
    jsonb_build_object(
      'user_id', NEW.id,
      'email', NEW.email,
      'metadata', NEW.raw_user_meta_data
    )
  );
  
  RETURN NEW;
END;
$$;

-- Create trigger to automatically create profile when user signs up
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();