/*
  # Create Profile Trigger

  1. New Functions
    - `handle_new_user_profile`: Function to automatically create a profile when a new user is created
  
  2. Security
    - Function runs with SECURITY DEFINER to bypass RLS
  
  3. Changes
    - Adds a trigger on auth.users to automatically create profiles
    - Extracts full_name and role from user metadata
*/

-- Create a function that inserts a new row into the profiles table
CREATE OR REPLACE FUNCTION public.handle_new_user_profile()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name', -- Extract full_name from raw_user_meta_data
    COALESCE(NEW.raw_user_meta_data->>'role', 'client')::user_role -- Extract role or default to 'client'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a trigger that fires after a new user is inserted into auth.users
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_profile();