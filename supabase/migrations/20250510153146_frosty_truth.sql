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

-- Check if policy exists before creating it
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' 
    AND policyname = 'Users can update their own social media usernames'
  ) THEN
    EXECUTE 'CREATE POLICY "Users can update their own social media usernames"
      ON profiles
      FOR UPDATE
      TO authenticated
      USING (id = auth.uid())
      WITH CHECK (id = auth.uid())';
  END IF;
END $$;