/*
  # Add admin user

  1. Changes
    - Update specified user's role to 'admin'
  
  2. Security
    - Maintains existing RLS policies
    - Only updates a specific user
*/

-- Function to safely update user role to admin
CREATE OR REPLACE FUNCTION make_user_admin(user_email TEXT)
RETURNS void AS $$
BEGIN
  UPDATE profiles
  SET role = 'admin'
  WHERE email = user_email;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;