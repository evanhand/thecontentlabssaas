/*
  # Add missing fields to onboarding_audit table
  
  1. New Fields
     - Add missing fields for content analysis:
       - `hook_text` (text)
       - `hook_archetype` (text)
       - `hook_effectiveness_notes` (text)
       - `cta_type` (text)
       - `cta_effectiveness` (text)
  
  2. Notes
     - The `webvideourl` and `videothumbnail` fields already exist in the table
     - The `caption`, `hashtags`, `duration`, `core_content_idea` fields also already exist
*/

-- Add missing fields to onboarding_audit table
ALTER TABLE IF EXISTS public.onboarding_audit
ADD COLUMN IF NOT EXISTS hook_text text,
ADD COLUMN IF NOT EXISTS hook_archetype text,
ADD COLUMN IF NOT EXISTS hook_effectiveness_notes text,
ADD COLUMN IF NOT EXISTS cta_type text,
ADD COLUMN IF NOT EXISTS cta_effectiveness text;