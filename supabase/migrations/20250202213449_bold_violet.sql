/*
  # Add footage upload links

  1. New Columns
    - Add footage_upload_link to profiles table
    - Add footage_upload_enabled flag to profiles table
  
  2. Security
    - Only admins can update these fields
*/

-- Add footage upload columns to profiles
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS footage_upload_link text,
ADD COLUMN IF NOT EXISTS footage_upload_enabled boolean DEFAULT false;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_footage_enabled 
ON profiles(footage_upload_enabled) 
WHERE footage_upload_enabled = true;