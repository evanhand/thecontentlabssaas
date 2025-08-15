/*
  # Fix User Creation System
  
  1. Changes
    - Drop existing trigger and function
    - Create new trigger function with proper error handling
    - Add proper role validation
    - Add default instance creation
    
  2. Security
    - Maintain existing RLS policies
    - Ensure proper role assignment
*/

-- Drop existing trigger first
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create trigger function for profile creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_role user_role;
BEGIN
  -- Validate and set role
  BEGIN
    v_role := COALESCE(
      (NEW.raw_user_meta_data->>'role')::user_role,
      'client'::user_role
    );
  EXCEPTION WHEN OTHERS THEN
    v_role := 'client'::user_role;
  END;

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
    v_role,
    NEW.raw_user_meta_data->>'full_name',
    now(),
    now()
  );

  RETURN NEW;
END;
$$;

-- Create trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Create default instance if it doesn't exist
INSERT INTO auth.instances (
  id,
  uuid,
  raw_base_config,
  created_at,
  updated_at
)
SELECT 
  gen_random_uuid(),
  gen_random_uuid(),
  '{"site_url": "https://jzhpazqyoceojfvjhpoo.supabase.co", "jwt_exp": 3600}'::jsonb,
  now(),
  now()
WHERE NOT EXISTS (
  SELECT 1 FROM auth.instances LIMIT 1
);