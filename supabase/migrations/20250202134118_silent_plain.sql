/*
  # Update admin role and add clients management

  1. Changes
    - Force update the role to admin for business@thecontentlabs.io
*/

-- Force update the role to admin
UPDATE profiles 
SET role = 'admin'
WHERE email = 'business@thecontentlabs.io';