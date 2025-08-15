/*
  # Add social media stats tracking

  1. Changes
    - Add social_media_stats JSONB column to profiles table
    - Add index for faster lookups
*/

-- Add social_media_stats column to profiles
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS social_media_stats jsonb DEFAULT '{}'::jsonb;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_social_media_stats 
ON profiles USING gin(social_media_stats);