/*
  # Simplify User Creation System
  
  1. Changes
    - Remove complex user creation functions
    - Add simple profile creation trigger
    - Let Supabase handle auth
    
  2. Security
    - Maintain proper role assignment
    - Keep audit logging
*/

-- Drop complex functions we don't need
DROP FUNCTION IF EXISTS create_new_user(text, text, user_role, text);

-- Create simple trigger for profile creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  -- Create profile with role from metadata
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

  -- Log the creation
  INSERT INTO auth_audit_log (
    user_id,
    event_type,
    ip_address,
    user_agent
  )
  VALUES (
    NEW.id,
    'user_created',
    current_setting('request.headers', true)::json->>'x-real-ip',
    current_setting('request.headers', true)::json->>'user-agent'
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Ensure trigger exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();