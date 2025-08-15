/*
  # Add Content Analysis Columns to Scrapes Table
  
  1. Changes
    - Add detailed content analysis columns for better content categorization and evaluation
    - Update upsert function to include new columns
    
  2. Security
    - Maintain existing RLS policies
*/

-- Add new content analysis columns to scrapes table
ALTER TABLE scrapes
ADD COLUMN IF NOT EXISTS core_content_idea text,
ADD COLUMN IF NOT EXISTS idea_type text,
ADD COLUMN IF NOT EXISTS idea_strength_notes text,
ADD COLUMN IF NOT EXISTS idea_replicability text,

ADD COLUMN IF NOT EXISTS hook_text text,
ADD COLUMN IF NOT EXISTS hook_effectiveness_notes text,
ADD COLUMN IF NOT EXISTS hook_curiosity_rating_1_to_5 integer,

ADD COLUMN IF NOT EXISTS script_notes text,
ADD COLUMN IF NOT EXISTS info_density_rating_1_to_5 integer,
ADD COLUMN IF NOT EXISTS emotional_flow text,

ADD COLUMN IF NOT EXISTS format_type text,
ADD COLUMN IF NOT EXISTS camera_style text,
ADD COLUMN IF NOT EXISTS editing_notes text,
ADD COLUMN IF NOT EXISTS caption_strategy text,
ADD COLUMN IF NOT EXISTS sound_design_notes text,

ADD COLUMN IF NOT EXISTS primary_emotional_trigger text,
ADD COLUMN IF NOT EXISTS x_factor_elements text,
ADD COLUMN IF NOT EXISTS target_audience_identity text,

ADD COLUMN IF NOT EXISTS repeatable_elements text,
ADD COLUMN IF NOT EXISTS remix_opportunities text,

-- Add client_name column for easier identification
ADD COLUMN IF NOT EXISTS client_name text;

-- Update the upsert function to include new columns
CREATE OR REPLACE FUNCTION upsert_scrape_data(
  p_id text,
  p_user_id uuid,
  p_platform text,
  p_name text,
  p_following integer,
  p_fans integer,
  p_heart integer,
  p_webVideoUrl text,
  p_caption text,
  p_duration text,
  p_hashtags text[],
  p_playCount integer,
  p_likeCount integer,
  p_commentCount integer,
  p_shareCount integer,
  p_collectCount integer,
  p_subtitleLanguage text,
  p_transcript text,
  p_videothumbnail text,
  p_funnel_stage text DEFAULT NULL,
  p_hook_archetype text DEFAULT NULL,
  p_emotional_trigger text DEFAULT NULL,
  p_core_topic text DEFAULT NULL,
  p_scripting_structure text DEFAULT NULL,
  p_cta_type text DEFAULT NULL,
  p_performance_score integer DEFAULT NULL,
  p_client_name text DEFAULT NULL,
  
  -- New content analysis parameters
  p_core_content_idea text DEFAULT NULL,
  p_idea_type text DEFAULT NULL,
  p_idea_strength_notes text DEFAULT NULL,
  p_idea_replicability text DEFAULT NULL,
  
  p_hook_text text DEFAULT NULL,
  p_hook_effectiveness_notes text DEFAULT NULL,
  p_hook_curiosity_rating_1_to_5 integer DEFAULT NULL,
  
  p_script_notes text DEFAULT NULL,
  p_info_density_rating_1_to_5 integer DEFAULT NULL,
  p_emotional_flow text DEFAULT NULL,
  
  p_format_type text DEFAULT NULL,
  p_camera_style text DEFAULT NULL,
  p_editing_notes text DEFAULT NULL,
  p_caption_strategy text DEFAULT NULL,
  p_sound_design_notes text DEFAULT NULL,
  
  p_primary_emotional_trigger text DEFAULT NULL,
  p_x_factor_elements text DEFAULT NULL,
  p_target_audience_identity text DEFAULT NULL,
  
  p_repeatable_elements text DEFAULT NULL,
  p_remix_opportunities text DEFAULT NULL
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
    transcript,
    videothumbnail,
    funnel_stage,
    hook_archetype,
    emotional_trigger,
    core_topic,
    scripting_structure,
    cta_type,
    performance_score,
    client_name,
    
    -- New content analysis fields
    core_content_idea,
    idea_type,
    idea_strength_notes,
    idea_replicability,
    
    hook_text,
    hook_effectiveness_notes,
    hook_curiosity_rating_1_to_5,
    
    script_notes,
    info_density_rating_1_to_5,
    emotional_flow,
    
    format_type,
    camera_style,
    editing_notes,
    caption_strategy,
    sound_design_notes,
    
    primary_emotional_trigger,
    x_factor_elements,
    target_audience_identity,
    
    repeatable_elements,
    remix_opportunities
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
    p_transcript,
    p_videothumbnail,
    p_funnel_stage,
    p_hook_archetype,
    p_emotional_trigger,
    p_core_topic,
    p_scripting_structure,
    p_cta_type,
    p_performance_score,
    p_client_name,
    
    -- New content analysis values
    p_core_content_idea,
    p_idea_type,
    p_idea_strength_notes,
    p_idea_replicability,
    
    p_hook_text,
    p_hook_effectiveness_notes,
    p_hook_curiosity_rating_1_to_5,
    
    p_script_notes,
    p_info_density_rating_1_to_5,
    p_emotional_flow,
    
    p_format_type,
    p_camera_style,
    p_editing_notes,
    p_caption_strategy,
    p_sound_design_notes,
    
    p_primary_emotional_trigger,
    p_x_factor_elements,
    p_target_audience_identity,
    
    p_repeatable_elements,
    p_remix_opportunities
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
    transcript = EXCLUDED.transcript,
    videothumbnail = EXCLUDED.videothumbnail,
    funnel_stage = EXCLUDED.funnel_stage,
    hook_archetype = EXCLUDED.hook_archetype,
    emotional_trigger = EXCLUDED.emotional_trigger,
    core_topic = EXCLUDED.core_topic,
    scripting_structure = EXCLUDED.scripting_structure,
    cta_type = EXCLUDED.cta_type,
    performance_score = EXCLUDED.performance_score,
    client_name = EXCLUDED.client_name,
    
    -- Update new content analysis fields
    core_content_idea = EXCLUDED.core_content_idea,
    idea_type = EXCLUDED.idea_type,
    idea_strength_notes = EXCLUDED.idea_strength_notes,
    idea_replicability = EXCLUDED.idea_replicability,
    
    hook_text = EXCLUDED.hook_text,
    hook_effectiveness_notes = EXCLUDED.hook_effectiveness_notes,
    hook_curiosity_rating_1_to_5 = EXCLUDED.hook_curiosity_rating_1_to_5,
    
    script_notes = EXCLUDED.script_notes,
    info_density_rating_1_to_5 = EXCLUDED.info_density_rating_1_to_5,
    emotional_flow = EXCLUDED.emotional_flow,
    
    format_type = EXCLUDED.format_type,
    camera_style = EXCLUDED.camera_style,
    editing_notes = EXCLUDED.editing_notes,
    caption_strategy = EXCLUDED.caption_strategy,
    sound_design_notes = EXCLUDED.sound_design_notes,
    
    primary_emotional_trigger = EXCLUDED.primary_emotional_trigger,
    x_factor_elements = EXCLUDED.x_factor_elements,
    target_audience_identity = EXCLUDED.target_audience_identity,
    
    repeatable_elements = EXCLUDED.repeatable_elements,
    remix_opportunities = EXCLUDED.remix_opportunities;
END;
$$;