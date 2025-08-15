/*
  # Create Content Strategy Calendar Table
  
  1. New Tables
    - `content_strategy_calendar`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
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
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS
    - Add policies for:
      - Admins can manage all content strategy calendar items
      - Users can only view and manage their own content strategy calendar items
*/

-- Create content_strategy_calendar table
CREATE TABLE content_strategy_calendar (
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
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE content_strategy_calendar ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Admins can manage all content strategy calendar items"
  ON content_strategy_calendar
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Users can manage their own content strategy calendar items"
  ON content_strategy_calendar
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX idx_content_strategy_calendar_user_id ON content_strategy_calendar(user_id);
CREATE INDEX idx_content_strategy_calendar_funnel_stage ON content_strategy_calendar(funnel_stage);
CREATE INDEX idx_content_strategy_calendar_idea_number ON content_strategy_calendar(idea_number);

-- Create trigger function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_content_strategy_calendar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
CREATE TRIGGER update_content_strategy_calendar_timestamp
  BEFORE UPDATE ON content_strategy_calendar
  FOR EACH ROW
  EXECUTE FUNCTION update_content_strategy_calendar_timestamp();

-- Create function to bulk upsert content strategy calendar items
CREATE OR REPLACE FUNCTION upsert_content_strategy_calendar_items(
  p_user_id uuid,
  p_items jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Validate admin role or self
  IF NOT (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    ) OR auth.uid() = p_user_id
  ) THEN
    RAISE EXCEPTION 'Only admins or the account owner can update content strategy calendar items';
  END IF;

  -- Perform the upsert
  INSERT INTO content_strategy_calendar (
    user_id,
    idea_number,
    funnel_stage,
    core_topic_angle,
    data_backed_frameworks_to_apply,
    why_this_idea_works,
    suggested_hook_archetype,
    hook_examples,
    script_outline_talking_points,
    suggested_cta_type,
    engagement_prompts,
    suggested_script,
    data_backed_editing_instructions,
    data_backed_visual_style_suggestions
  )
  SELECT
    p_user_id,
    (item->>'idea_number')::integer,
    item->>'funnel_stage',
    item->>'core_topic_angle',
    item->>'data_backed_frameworks_to_apply',
    item->>'why_this_idea_works',
    item->>'suggested_hook_archetype',
    CASE 
      WHEN jsonb_typeof(item->'hook_examples') = 'array' 
      THEN ARRAY(SELECT jsonb_array_elements_text(item->'hook_examples'))
      ELSE ARRAY[item->>'hook_examples']::text[]
    END,
    CASE 
      WHEN jsonb_typeof(item->'script_outline_talking_points') = 'array' 
      THEN ARRAY(SELECT jsonb_array_elements_text(item->'script_outline_talking_points'))
      ELSE ARRAY[item->>'script_outline_talking_points']::text[]
    END,
    item->>'suggested_cta_type',
    CASE 
      WHEN jsonb_typeof(item->'engagement_prompts') = 'array' 
      THEN ARRAY(SELECT jsonb_array_elements_text(item->'engagement_prompts'))
      ELSE ARRAY[item->>'engagement_prompts']::text[]
    END,
    item->>'suggested_script',
    item->>'data_backed_editing_instructions',
    item->>'data_backed_visual_style_suggestions'
  FROM jsonb_array_elements(p_items) AS item
  ON CONFLICT (id) 
  DO UPDATE SET
    idea_number = EXCLUDED.idea_number,
    funnel_stage = EXCLUDED.funnel_stage,
    core_topic_angle = EXCLUDED.core_topic_angle,
    data_backed_frameworks_to_apply = EXCLUDED.data_backed_frameworks_to_apply,
    why_this_idea_works = EXCLUDED.why_this_idea_works,
    suggested_hook_archetype = EXCLUDED.suggested_hook_archetype,
    hook_examples = EXCLUDED.hook_examples,
    script_outline_talking_points = EXCLUDED.script_outline_talking_points,
    suggested_cta_type = EXCLUDED.suggested_cta_type,
    engagement_prompts = EXCLUDED.engagement_prompts,
    suggested_script = EXCLUDED.suggested_script,
    data_backed_editing_instructions = EXCLUDED.data_backed_editing_instructions,
    data_backed_visual_style_suggestions = EXCLUDED.data_backed_visual_style_suggestions,
    updated_at = now();
END;
$$;