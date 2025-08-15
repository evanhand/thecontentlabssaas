/*
  # Add Example Script to Content Calendar
  
  1. Changes
    - Add example_script column to content_calendar table
    - Update existing functions to include example_script
    
  2. Security
    - Maintain existing RLS policies
    - Ensure proper data handling
*/

-- Add example_script column to content_calendar table
ALTER TABLE content_calendar
ADD COLUMN IF NOT EXISTS example_script text;

-- Update the CSV import function to include the example_script field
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
  p_full_name text DEFAULT NULL,
  p_example_script text DEFAULT NULL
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
    full_name,
    example_script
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
    v_full_name,
    p_example_script
  ) RETURNING id INTO v_id;

  RETURN v_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;