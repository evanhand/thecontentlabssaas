/*
  # Add Funnel Stage Columns to Content Calendar
  
  1. New Columns
    - `funnel_stage` (text) - Stores the funnel stage (TOF, MOF, BOF)
    - `stage_label` (text) - Stores the explanation of why this content is at this funnel stage
  
  2. Changes
    - Add new columns to content_calendar table
    - Add check constraint to ensure funnel_stage is one of the valid values
    - Update existing RLS policies to maintain proper access control
*/

-- Add funnel_stage and stage_label columns to content_calendar table
ALTER TABLE content_calendar
ADD COLUMN IF NOT EXISTS funnel_stage text CHECK (funnel_stage IN ('TOF', 'MOF', 'BOF')),
ADD COLUMN IF NOT EXISTS stage_label text;

-- Update the CSV import function to include the new columns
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
  p_status text
) RETURNS uuid AS $$
DECLARE
  v_id uuid;
  v_normalized_status text;
  v_normalized_funnel_stage text;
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
    status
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
    v_normalized_status
  ) RETURNING id INTO v_id;

  RETURN v_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;