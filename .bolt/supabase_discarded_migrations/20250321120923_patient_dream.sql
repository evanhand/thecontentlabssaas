/*
  # Fix User Creation Process

  1. Changes
    - Simplify profile creation trigger
    - Add better error handling
    - Remove complex role casting
    - Add proper logging
    
  2. Security
    - Maintain RLS policies
    - Keep security definer
*/

-- Drop existing trigger and function
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();

-- Create simplified trigger function
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  -- Simple insert with default role if not specified
  INSERT INTO public.profiles (
    id,
    email,
    role,
    full_name
  )
  VALUES (
    NEW.id,
    NEW.email,
    CASE 
      WHEN NEW.raw_user_meta_data->>'role' IS NULL THEN 'client'::user_role
      ELSE (NEW.raw_user_meta_data->>'role')::user_role
    END,
    NEW.raw_user_meta_data->>'full_name'
  );

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Log error but allow user creation to proceed
  INSERT INTO auth_audit_log (
    event_type,
    user_id,
    ip_address,
    user_agent
  ) VALUES (
    'profile_creation_error',
    NEW.id,
    current_setting('request.headers', true)::json->>'x-real-ip',
    current_setting('request.headers', true)::json->>'user-agent'
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create new trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();