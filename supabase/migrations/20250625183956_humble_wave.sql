/*
  # Create content_audits table

  1. New Tables
    - `content_audits` - Stores detailed content analysis data for users
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to profiles)
      - `client_name` (text)
      - `platform` (text)
      - `views` (integer)
      - `likes` (integer)
      - `shares` (integer)
      - `saves` (integer)
      - `comments` (integer)
      - `duration` (text)
      - `caption` (text)
      - `hashtags` (text)
      - `core_content_idea` (text)
      - `idea_type` (text)
      - `idea_strength_notes` (text)
      - `idea_replicability` (text)
      - `hook` (text)
      - `hook_archetype` (text)
      - `hook_effectiveness` (text)
      - `scripting_structure` (text)
      - `script_notes` (text)
      - `info_density` (integer)
      - `emotional_flow` (text)
      - `format_type` (text)
      - `camera_style` (text)
      - `editing_notes` (text)
      - `caption_strategy` (text)
      - `sound_design` (text)
      - `creator_persona` (text)
      - `primary_emotional_trigger` (text)
      - `x_factor_elements` (text)
      - `target_audience_identity` (text)
      - `engagement_rate` (text)
      - `cta_type` (text)
      - `repeatable_elements` (text)
      - `remix_opportunities` (text)
      - `created_at` (timestamptz, default: now())
      - `updated_at` (timestamptz, default: now())
  
  2. Security
    - Enable RLS on `content_audits` table
    - Add policies for admins to manage all content audits
    - Add policies for users to view their own content audits
*/

-- Create content_audits table
CREATE TABLE IF NOT EXISTS content_audits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  client_name TEXT,
  platform TEXT,
  views INTEGER,
  likes INTEGER,
  shares INTEGER,
  saves INTEGER,
  comments INTEGER,
  duration TEXT,
  caption TEXT,
  hashtags TEXT,
  core_content_idea TEXT,
  idea_type TEXT,
  idea_strength_notes TEXT,
  idea_replicability TEXT,
  hook TEXT,
  hook_archetype TEXT,
  hook_effectiveness TEXT,
  scripting_structure TEXT,
  script_notes TEXT,
  info_density INTEGER,
  emotional_flow TEXT,
  format_type TEXT,
  camera_style TEXT,
  editing_notes TEXT,
  caption_strategy TEXT,
  sound_design TEXT,
  creator_persona TEXT,
  primary_emotional_trigger TEXT,
  x_factor_elements TEXT,
  target_audience_identity TEXT,
  engagement_rate TEXT,
  cta_type TEXT,
  repeatable_elements TEXT,
  remix_opportunities TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create index on user_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_content_audits_user_id ON content_audits(user_id);

-- Create index on platform for filtering
CREATE INDEX IF NOT EXISTS idx_content_audits_platform ON content_audits(platform);

-- Enable Row Level Security
ALTER TABLE content_audits ENABLE ROW LEVEL SECURITY;

-- Create policy for admins to manage all content audits
CREATE POLICY "Admins can manage all content audits" 
  ON content_audits
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Create policy for users to view their own content audits
CREATE POLICY "Users can view their own content audits" 
  ON content_audits
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Create trigger to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_content_audits_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_content_audits_timestamp
BEFORE UPDATE ON content_audits
FOR EACH ROW
EXECUTE FUNCTION update_content_audits_timestamp();