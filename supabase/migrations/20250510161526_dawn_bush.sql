/*
  # Add Social Media Username Columns
  
  1. Changes
    - Add tiktok_username and instagram_username columns to profiles table
    - Add indexes for faster lookups
    - Add RLS policy for users to update their own social media usernames
    
  2. Security
    - Maintain existing RLS policies
    - Allow users to update their own social media usernames
*/

-- Add social media username columns to profiles table
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS tiktok_username text,
ADD COLUMN IF NOT EXISTS instagram_username text;

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_tiktok_username 
ON profiles(tiktok_username) 
WHERE tiktok_username IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_profiles_instagram_username 
ON profiles(instagram_username) 
WHERE instagram_username IS NOT NULL;

-- Create policy for users to update their own social media usernames
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' 
    AND policyname = 'users_update_social_media_usernames'
  ) THEN
    CREATE POLICY "users_update_social_media_usernames"
      ON profiles
      FOR UPDATE
      TO authenticated
      USING (id = auth.uid())
      WITH CHECK (id = auth.uid());
  END IF;
END $$;