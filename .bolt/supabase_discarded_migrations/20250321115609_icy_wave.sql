/*
  # Fix User Creation System
  
  1. Changes
    - Drop custom user creation function
    - Add trigger to handle profile creation after auth.users insert
    - Add proper error handling
    
  2. Security
    - Use Supabase's built-in auth system
    - Maintain proper role assignment
*/

-- Drop the custom function as we'll use Supabase's built-in auth
DROP FUNCTION IF EXISTS create_user_manually(text, text, user_role, text);

-- Create or replace the profile creation trigger
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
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
    (NEW.raw_user_meta_data->>'role')::user_role,
    NEW.raw_user_meta_data->>'full_name'
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create trigger for automatic profile creation
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Create any missing profiles for existing users
INSERT INTO public.profiles (id, email, role, full_name)
SELECT 
  id,
  email,
  COALESCE((raw_user_meta_data->>'role')::user_role, 'client'::user_role),
  raw_user_meta_data->>'full_name'
FROM auth.users
WHERE NOT EXISTS (
  SELECT 1 FROM public.profiles WHERE profiles.id = users.id
);