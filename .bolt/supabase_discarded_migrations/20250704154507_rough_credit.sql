/*
  # Fix content_strategy_calendar table

  1. New Tables
    - Creates the `content_strategy_calendar` table if it doesn't exist
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to profiles)
      - `idea_number` (integer)
      - `funnel_stage` (text)
      - `core_topic_angle` (text)
      - `data_backed_frameworks_to_apply` (text)
      - `why_this_idea_works` (text)
      - `suggested_hook_archetype` (text)
      - `hook_examples` (text array)
      - `script_outline_talking_points` (text array)
      - `suggested_cta_type` (text)
      - `engagement_prompts` (text array)
      - `suggested_script` (text)
      - `data_backed_editing_instructions` (text)
      - `data_backed_visual_style_suggestions` (text)
      - `created_at` (timestamp with time zone)
      - `updated_at` (timestamp with time zone)
      - `date` (date)
      - `captions_and_hashtags` (text)
      - `instagram_performance` (text)
      - `tiktok_performance` (text)
  2. Security
    - Enable RLS on `content_strategy_calendar` table
    - Add policies for authenticated users to manage their own content
*/

-- Create content_strategy_calendar table if it doesn't exist
CREATE TABLE IF NOT EXISTS content_strategy_calendar (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  idea_number integer,
  funnel_stage text,
  core_topic_angle text,
  data_backed_frameworks_to_apply text,
  why_this_idea_works text,
  suggested_hook_archetype text,
  hook_examples text[],
  script_outline_talking_points text[],
  suggested_cta_type text,
  engagement_prompts text[],
  suggested_script text,
  data_backed_editing_instructions text,
  data_backed_visual_style_suggestions text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  date date,
  captions_and_hashtags text,
  instagram_performance text,
  tiktok_performance text
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_content_strategy_calendar_user_id ON content_strategy_calendar(user_id);
CREATE INDEX IF NOT EXISTS idx_content_strategy_calendar_date ON content_strategy_calendar(date) WHERE date IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_content_strategy_calendar_funnel_stage ON content_strategy_calendar(funnel_stage) WHERE funnel_stage IS NOT NULL;

-- Enable Row Level Security
ALTER TABLE content_strategy_calendar ENABLE ROW LEVEL SECURITY;

-- Create policies
DO $$
BEGIN
  -- Check if the policy already exists
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'content_strategy_calendar' AND policyname = 'users_manage_own_content'
  ) THEN
    CREATE POLICY users_manage_own_content ON content_strategy_calendar
      FOR ALL
      TO authenticated
      USING (user_id = auth.uid())
      WITH CHECK (user_id = auth.uid());
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'content_strategy_calendar' AND policyname = 'admin_manage_all_content'
  ) THEN
    CREATE POLICY admin_manage_all_content ON content_strategy_calendar
      FOR ALL
      TO authenticated
      USING (EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
      ))
      WITH CHECK (EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
      ));
  END IF;
END $$;

-- Create trigger for updating timestamp
CREATE OR REPLACE FUNCTION update_content_strategy_calendar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_content_strategy_calendar_timestamp'
  ) THEN
    CREATE TRIGGER update_content_strategy_calendar_timestamp
    BEFORE UPDATE ON content_strategy_calendar
    FOR EACH ROW
    EXECUTE FUNCTION update_content_strategy_calendar_timestamp();
  END IF;
END $$;