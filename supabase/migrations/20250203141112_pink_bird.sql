-- Drop the old social_media_stats column and index
DROP INDEX IF EXISTS idx_profiles_social_media_stats;
ALTER TABLE profiles DROP COLUMN IF EXISTS social_media_stats;