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

-- Update the Settings component to handle social media usernames
CREATE OR REPLACE FUNCTION update_profile_social_media(
  p_user_id uuid,
  p_tiktok_username text,
  p_instagram_username text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Verify user is updating their own profile or is an admin
  IF p_user_id != auth.uid() AND NOT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'You can only update your own profile';
  END IF;

  -- Update the profile
  UPDATE profiles
  SET 
    tiktok_username = p_tiktok_username,
    instagram_username = p_instagram_username,
    updated_at = now()
  WHERE id = p_user_id;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION update_profile_social_media(uuid, text, text) TO authenticated;