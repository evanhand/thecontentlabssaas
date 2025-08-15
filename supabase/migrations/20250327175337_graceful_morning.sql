/*
  # Add TikTok Profile URL Column
  
  1. Changes
    - Add tiktok_profile_url column to profiles table
    - Add index for faster lookups
    - Update RLS policies to allow users to update their own URL
*/

-- Add tiktok_profile_url column to profiles table
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS tiktok_profile_url text;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_tiktok_url 
ON profiles(tiktok_profile_url)
WHERE tiktok_profile_url IS NOT NULL;

-- Update RLS policies to allow users to update their own URL
CREATE POLICY "Users can update their own TikTok URL"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());