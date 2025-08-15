/*
  # Add Content Analysis Columns to Scrapes Table
  
  1. Changes
    - Add funnel_stage column to track content funnel position (TOF, MOF, BOF)
    - Add hook_archetype column to categorize hook types
    - Add emotional_trigger column to track emotional response
    - Add core_topic column to categorize main content topic
    - Add scripting_structure column to track content structure
    - Add cta_type column to track call-to-action type
    - Add performance_score column to track content performance
    
  2. Security
    - Maintain existing RLS policies
*/

-- Add new columns to scrapes table
ALTER TABLE scrapes
ADD COLUMN IF NOT EXISTS funnel_stage text,
ADD COLUMN IF NOT EXISTS hook_archetype text,
ADD COLUMN IF NOT EXISTS emotional_trigger text,
ADD COLUMN IF NOT EXISTS core_topic text,
ADD COLUMN IF NOT EXISTS scripting_structure text,
ADD COLUMN IF NOT EXISTS cta_type text,
ADD COLUMN IF NOT EXISTS performance_score integer;

-- Update the upsert function to include new columns
CREATE OR REPLACE FUNCTION upsert_scrape_data(
  p_id bigint,
  p_user_id uuid,
  p_platform text,
  p_name text,
  p_following integer,
  p_fans integer,
  p_heart integer,
  p_webVideoUrl text,
  p_caption text,
  p_duration integer,
  p_hashtags text[],
  p_playCount integer,
  p_likeCount integer,
  p_commentCount integer,
  p_shareCount integer,
  p_collectCount integer,
  p_subtitleLanguage text,
  p_subtitleLink text,
  p_transcript text,
  p_funnel_stage text DEFAULT NULL,
  p_hook_archetype text DEFAULT NULL,
  p_emotional_trigger text DEFAULT NULL,
  p_core_topic text DEFAULT NULL,
  p_scripting_structure text DEFAULT NULL,
  p_cta_type text DEFAULT NULL,
  p_performance_score integer DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Insert or update scrape data
  INSERT INTO scrapes (
    id,
    user_id,
    platform,
    timestamp,
    name,
    following,
    fans,
    heart,
    webVideoUrl,
    caption,
    duration,
    hashtags,
    playCount,
    likeCount,
    commentCount,
    shareCount,
    collectCount,
    subtitleLanguage,
    subtitleLink,
    transcript,
    funnel_stage,
    hook_archetype,
    emotional_trigger,
    core_topic,
    scripting_structure,
    cta_type,
    performance_score
  )
  VALUES (
    p_id,
    p_user_id,
    p_platform,
    now(),
    p_name,
    p_following,
    p_fans,
    p_heart,
    p_webVideoUrl,
    p_caption,
    p_duration,
    p_hashtags,
    p_playCount,
    p_likeCount,
    p_commentCount,
    p_shareCount,
    p_collectCount,
    p_subtitleLanguage,
    p_subtitleLink,
    p_transcript,
    p_funnel_stage,
    p_hook_archetype,
    p_emotional_trigger,
    p_core_topic,
    p_scripting_structure,
    p_cta_type,
    p_performance_score
  )
  ON CONFLICT (id) 
  DO UPDATE SET
    user_id = EXCLUDED.user_id,
    platform = EXCLUDED.platform,
    timestamp = EXCLUDED.timestamp,
    name = EXCLUDED.name,
    following = EXCLUDED.following,
    fans = EXCLUDED.fans,
    heart = EXCLUDED.heart,
    webVideoUrl = EXCLUDED.webVideoUrl,
    caption = EXCLUDED.caption,
    duration = EXCLUDED.duration,
    hashtags = EXCLUDED.hashtags,
    playCount = EXCLUDED.playCount,
    likeCount = EXCLUDED.likeCount,
    commentCount = EXCLUDED.commentCount,
    shareCount = EXCLUDED.shareCount,
    collectCount = EXCLUDED.collectCount,
    subtitleLanguage = EXCLUDED.subtitleLanguage,
    subtitleLink = EXCLUDED.subtitleLink,
    transcript = EXCLUDED.transcript,
    funnel_stage = EXCLUDED.funnel_stage,
    hook_archetype = EXCLUDED.hook_archetype,
    emotional_trigger = EXCLUDED.emotional_trigger,
    core_topic = EXCLUDED.core_topic,
    scripting_structure = EXCLUDED.scripting_structure,
    cta_type = EXCLUDED.cta_type,
    performance_score = EXCLUDED.performance_score;
END;
$$;