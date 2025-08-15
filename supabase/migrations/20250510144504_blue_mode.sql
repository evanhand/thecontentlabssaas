/*
  # Add User's Full Name to Content Calendar
  
  1. Changes
    - Add full_name column to content_calendar table
    - Update existing content_calendar entries with user names from profiles
    - Modify content calendar functions to include full_name
    
  2. Security
    - Maintain existing RLS policies
    - Ensure proper data handling
*/

-- Add full_name column to content_calendar table
ALTER TABLE content_calendar
ADD COLUMN IF NOT EXISTS full_name text;

-- Update existing content_calendar entries with user names from profiles
UPDATE content_calendar cc
SET full_name = p.full_name
FROM profiles p
WHERE cc.user_id = p.id
AND cc.full_name IS NULL;

-- Update the CSV import function to include the full_name field
CREATE OR REPLACE FUNCTION import_content_calendar(
  p_user_id uuid,
  p_date date,
  p_day text,
  p_content_type text,
  p_topic text,
  p_funnel_stage text,
  p_stage_label text,
  p_hooks text[],
  p_talking_points text[],
  p_engagement_prompts text[],
  p_status text,
  p_full_name text DEFAULT NULL
) RETURNS uuid AS $$
DECLARE
  v_id uuid;
  v_normalized_status text;
  v_normalized_funnel_stage text;
  v_full_name text;
BEGIN
  -- Normalize status
  v_normalized_status := CASE 
    WHEN LOWER(p_status) = 'completed' THEN 'published'
    ELSE LOWER(p_status)
  END;

  -- Normalize funnel stage
  v_normalized_funnel_stage := CASE
    WHEN UPPER(p_funnel_stage) IN ('TOF', 'MOF', 'BOF') THEN UPPER(p_funnel_stage)
    ELSE NULL
  END;
  
  -- Get full_name if not provided
  IF p_full_name IS NULL THEN
    SELECT full_name INTO v_full_name
    FROM profiles
    WHERE id = p_user_id;
  ELSE
    v_full_name := p_full_name;
  END IF;

  -- Insert the content
  INSERT INTO content_calendar (
    user_id,
    date,
    day,
    content_type,
    topic,
    funnel_stage,
    stage_label,
    hooks,
    talking_points,
    engagement_prompts,
    status,
    full_name
  ) VALUES (
    p_user_id,
    p_date,
    p_day,
    p_content_type,
    p_topic,
    v_normalized_funnel_stage,
    p_stage_label,
    p_hooks,
    p_talking_points,
    p_engagement_prompts,
    v_normalized_status,
    v_full_name
  ) RETURNING id INTO v_id;

  RETURN v_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a trigger function to automatically set full_name when inserting/updating content_calendar
CREATE OR REPLACE FUNCTION set_content_calendar_full_name()
RETURNS TRIGGER AS $$
BEGIN
  -- Only set full_name if it's NULL
  IF NEW.full_name IS NULL THEN
    SELECT full_name INTO NEW.full_name
    FROM profiles
    WHERE id = NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
CREATE TRIGGER set_content_calendar_full_name_trigger
  BEFORE INSERT OR UPDATE ON content_calendar
  FOR EACH ROW
  EXECUTE FUNCTION set_content_calendar_full_name();