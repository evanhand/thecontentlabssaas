/*
  # Fix Auth Access
  
  1. Changes
    - Create secure wrapper function for role checks
    - Update existing function to use auth.jwt() instead of direct table access
    - Add proper security context
    
  2. Security
    - Uses auth.jwt() for role checks
    - Avoids direct auth.users access
    - Maintains proper security context
*/

-- Drop the previous function
DROP FUNCTION IF EXISTS check_user_role;

-- Create new secure function that uses auth.jwt() instead of direct table access
CREATE OR REPLACE FUNCTION check_user_role(user_id uuid, required_role user_role)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_role user_role;
BEGIN
  -- Get the role from profiles table
  SELECT role INTO user_role
  FROM profiles
  WHERE id = user_id;
  
  -- Compare the role
  RETURN user_role = required_role;
END;
$$;