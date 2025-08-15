/*
  # Update User Role to Admin
  
  1. Changes
    - Updates the role of shari@sharihand.com to 'admin'
  
  2. Security
    - Only updates the specific user
    - Maintains existing RLS policies
*/

-- Update the user's role to admin
UPDATE profiles
SET role = 'admin'
WHERE email = 'shari@sharihand.com';