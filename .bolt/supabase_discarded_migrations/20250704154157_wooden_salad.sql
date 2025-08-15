/*
  # Create content_strategy_calendar table

  1. New Tables
    - `content_strategy_calendar` - Stores content strategy calendar items
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles.id)
      - `idea_number` (integer)
      - `funnel_stage` (text)
      - `core_topic_angle` (text)
      - `data_backed_frameworks_to_apply` (text)
      - `why_this_idea_works` (text)
      - `suggested_hook_archetype` (text)
      - `hook_examples` (text[])
      - `script_outline_talking_points` (text[])
      - `suggested_cta_type` (text)
      - `engagement_prompts` (text[])
      - `suggested_script` (text)
      - `data_backed_editing_instructions` (text)
      - `data_backed_visual_style_suggestions` (text)
      - `captions_and_hashtags` (text)
      - `date` (date)
      - `instagram_performance` (text)
      - `tiktok_performance` (text)
      - `created_at` (timestamp with time zone)
      - `updated_at` (timestamp with time zone)
  
  2. Security
    - Enable RLS on `content_strategy_calendar` table
    - Add policies for authenticated users to manage their own content
    - Add policies for admins to manage all content
*/

-- Create content_strategy_calendar table
CREATE TABLE IF NOT EXISTS content_strategy_calendar (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  idea_number INTEGER,
  funnel_stage TEXT CHECK (funnel_stage = ANY (ARRAY['TOF', 'MOF', 'BOF'])),
  core_topic_angle TEXT,
  data_backed_frameworks_to_apply TEXT,
  why_this_idea_works TEXT,
  suggested_hook_archetype TEXT,
  hook_examples TEXT[],
  script_outline_talking_points TEXT[],
  suggested_cta_type TEXT,
  engagement_prompts TEXT[],
  suggested_script TEXT,
  data_backed_editing_instructions TEXT,
  data_backed_visual_style_suggestions TEXT,
  captions_and_hashtags TEXT,
  date DATE,
  instagram_performance TEXT CHECK (instagram_performance IS NULL OR instagram_performance = ANY (ARRAY['below_average', 'average', 'above_average', 'viral'])),
  tiktok_performance TEXT CHECK (tiktok_performance IS NULL OR tiktok_performance = ANY (ARRAY['below_average', 'average', 'above_average', 'viral'])),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_content_strategy_calendar_user_id ON content_strategy_calendar(user_id);
CREATE INDEX IF NOT EXISTS idx_content_strategy_calendar_date ON content_strategy_calendar(date) WHERE date IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_content_strategy_calendar_instagram_performance ON content_strategy_calendar(instagram_performance) WHERE instagram_performance IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_content_strategy_calendar_tiktok_performance ON content_strategy_calendar(tiktok_performance) WHERE tiktok_performance IS NOT NULL;

-- Enable Row Level Security
ALTER TABLE content_strategy_calendar ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can manage their own content" 
  ON content_strategy_calendar
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can manage all content" 
  ON content_strategy_calendar
  FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  ));

-- Create trigger for updating timestamp
CREATE OR REPLACE FUNCTION update_content_strategy_calendar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_content_strategy_calendar_timestamp
BEFORE UPDATE ON content_strategy_calendar
FOR EACH ROW
EXECUTE FUNCTION update_content_strategy_calendar_timestamp();