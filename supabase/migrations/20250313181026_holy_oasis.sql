/*
  # Add Profile Creation Trigger

  1. Changes
    - Add trigger to automatically create profile when user is created
    - Ensure email and role are properly set from auth metadata
    - Add proper error handling
    
  2. Security
    - Maintain existing RLS policies
    - Run with elevated privileges
*/

-- Create function to handle new user creation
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
    COALESCE(
      (NEW.raw_user_meta_data->>'role')::user_role,
      'client'::user_role
    ),
    NEW.raw_user_meta_data->>'full_name'
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Create any missing profiles for existing users
INSERT INTO public.profiles (id, email, role, full_name)
SELECT 
  id,
  email,
  COALESCE(
    (raw_user_meta_data->>'role')::user_role,
    'client'::user_role
  ),
  raw_user_meta_data->>'full_name'
FROM auth.users
WHERE NOT EXISTS (
  SELECT 1 FROM public.profiles WHERE profiles.id = users.id
);