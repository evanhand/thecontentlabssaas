/*
  # Add Social Media Usernames to Profiles
  
  1. Changes
    - Add tiktok_username and instagram_username columns to profiles table
    - Add index for faster lookups
    - Update RLS policies to allow users to update their own usernames
*/

-- Add social media username columns to profiles table
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS tiktok_username TEXT,
ADD COLUMN IF NOT EXISTS instagram_username TEXT;

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_tiktok_username 
ON profiles(tiktok_username)
WHERE tiktok_username IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_profiles_instagram_username 
ON profiles(instagram_username)
WHERE instagram_username IS NOT NULL;

-- Add unique constraint to social_media_analytics table
ALTER TABLE social_media_analytics
ADD CONSTRAINT social_media_analytics_client_platform_date_post_url_key
UNIQUE (client_id, platform, date, post_url);

-- Update RLS policies to allow users to update their own usernames
CREATE POLICY "Users can update their own social media usernames"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());