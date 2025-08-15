/*
  # Add Content Analysis Columns to Onboarding Audit Table

  1. New Columns
    - Engagement metrics: views, likes, comments, shares, saves, engagement_rate, performance_score
    - Content elements: video_url, video_thumbnail, caption, hashtags, transcript, duration
    - Content insights: core_content_idea, hook_text, hook_archetype, hook_effectiveness_notes
    - CTA analysis: cta_type, cta_effectiveness
    - Performance analysis: what_is_working, what_is_not_working
*/

-- Add engagement metrics columns
ALTER TABLE public.onboarding_audit
ADD COLUMN views integer,
ADD COLUMN likes integer,
ADD COLUMN comments integer,
ADD COLUMN shares integer,
ADD COLUMN saves integer,
ADD COLUMN engagement_rate text,
ADD COLUMN performance_score text;

-- Add content elements columns
ALTER TABLE public.onboarding_audit
ADD COLUMN video_url text,
ADD COLUMN video_thumbnail text,
ADD COLUMN caption text,
ADD COLUMN hashtags text,
ADD COLUMN transcript text,
ADD COLUMN duration text;

-- Add content insights columns
ALTER TABLE public.onboarding_audit
ADD COLUMN core_content_idea text,
ADD COLUMN hook_text text,
ADD COLUMN hook_archetype text,
ADD COLUMN hook_effectiveness_notes text;

-- Add CTA analysis columns
ALTER TABLE public.onboarding_audit
ADD COLUMN cta_type text,
ADD COLUMN cta_effectiveness text;

-- Add performance analysis columns
ALTER TABLE public.onboarding_audit
ADD COLUMN what_is_working jsonb,
ADD COLUMN what_is_not_working jsonb;