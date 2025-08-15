/*
  # Add initial admin user

  1. Changes
    - Add admin user with email business@thecontentlabs.io
    - Set role to 'admin' for this user
*/

-- First, ensure the user exists in profiles table
INSERT INTO profiles (id, email, role, full_name)
SELECT 
  id,
  email,
  'admin'::user_role,
  'Admin User'
FROM auth.users
WHERE email = 'business@thecontentlabs.io'
ON CONFLICT (id) DO UPDATE
SET role = 'admin'::user_role
WHERE profiles.email = 'business@thecontentlabs.io';

-- If the user doesn't exist in auth.users yet, they'll need to sign up first
-- The profile will be created automatically during signup, and this migration
-- will update their role to admin when run