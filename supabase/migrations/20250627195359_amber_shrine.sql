/*
  # Fix User Registration Trigger

  1. Problem
    - User registration is failing with "Database error saving new user"
    - This indicates the trigger function that creates profiles is failing

  2. Solution
    - Update the trigger function to handle user creation more robustly
    - Ensure all required fields are properly handled
    - Add better error handling and logging

  3. Changes
    - Fix the handle_new_user trigger function
    - Ensure it properly extracts data from auth.users
    - Handle cases where metadata might be missing
*/

-- Drop existing trigger and function if they exist
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Create improved trigger function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  user_email text;
  user_full_name text;
  user_role user_role;
BEGIN
  -- Extract email from the new user record
  user_email := NEW.email;
  
  -- Extract full_name from metadata, with fallback
  user_full_name := COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'name',
    split_part(user_email, '@', 1) -- Use email prefix as fallback
  );
  
  -- Extract role from metadata, with fallback to 'client'
  user_role := COALESCE(
    (NEW.raw_user_meta_data->>'role')::user_role,
    'client'::user_role
  );

  -- Insert into profiles table
  INSERT INTO public.profiles (
    id,
    email,
    full_name,
    role,
    created_at,
    updated_at
  ) VALUES (
    NEW.id,
    user_email,
    user_full_name,
    user_role,
    NOW(),
    NOW()
  );

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log the error for debugging
    RAISE LOG 'Error in handle_new_user trigger: %', SQLERRM;
    -- Re-raise the error to prevent user creation if profile creation fails
    RAISE;
END;
$$;

-- Create the trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Also ensure we have a function to handle missing profiles
CREATE OR REPLACE FUNCTION public.ensure_profile_exists(user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  user_record auth.users%ROWTYPE;
  profile_exists boolean;
BEGIN
  -- Check if profile already exists
  SELECT EXISTS(
    SELECT 1 FROM public.profiles WHERE id = user_id
  ) INTO profile_exists;
  
  -- If profile doesn't exist, create it
  IF NOT profile_exists THEN
    -- Get user data from auth.users
    SELECT * INTO user_record FROM auth.users WHERE id = user_id;
    
    IF FOUND THEN
      INSERT INTO public.profiles (
        id,
        email,
        full_name,
        role,
        created_at,
        updated_at
      ) VALUES (
        user_record.id,
        user_record.email,
        COALESCE(
          user_record.raw_user_meta_data->>'full_name',
          user_record.raw_user_meta_data->>'name',
          split_part(user_record.email, '@', 1)
        ),
        COALESCE(
          (user_record.raw_user_meta_data->>'role')::user_role,
          'client'::user_role
        ),
        NOW(),
        NOW()
      );
    END IF;
  END IF;
END;
$$;