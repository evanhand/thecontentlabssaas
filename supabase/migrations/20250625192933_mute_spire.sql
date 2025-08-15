/*
  # Add columns to content_audits table

  1. New Columns
    - `following` (integer) - Number of accounts the user is following
    - `fans` (integer) - Number of fans/followers
    - `heart` (integer) - Number of hearts/likes received
    - `webvideourl` (text) - URL to the web video
    - `videothumbnail` (text) - URL to the video thumbnail
    - `transcript` (text) - Transcript of the video content
*/

-- Add following column
ALTER TABLE public.content_audits ADD COLUMN IF NOT EXISTS following INTEGER;

-- Add fans column
ALTER TABLE public.content_audits ADD COLUMN IF NOT EXISTS fans INTEGER;

-- Add heart column
ALTER TABLE public.content_audits ADD COLUMN IF NOT EXISTS heart INTEGER;

-- Add webvideourl column
ALTER TABLE public.content_audits ADD COLUMN IF NOT EXISTS webvideourl TEXT;

-- Add videothumbnail column
ALTER TABLE public.content_audits ADD COLUMN IF NOT EXISTS videothumbnail TEXT;

-- Add transcript column
ALTER TABLE public.content_audits ADD COLUMN IF NOT EXISTS transcript TEXT;

-- Create index for webvideourl to improve query performance
CREATE INDEX IF NOT EXISTS idx_content_audits_webvideourl ON public.content_audits (webvideourl) WHERE webvideourl IS NOT NULL;

-- Create index for videothumbnail to improve query performance
CREATE INDEX IF NOT EXISTS idx_content_audits_videothumbnail ON public.content_audits (videothumbnail) WHERE videothumbnail IS NOT NULL;