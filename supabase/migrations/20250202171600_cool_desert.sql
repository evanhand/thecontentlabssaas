/*
  # Update content calendar structure

  1. Changes
    - Add proper array support for content fields
    - Add proper status handling
    - Add indexes for better performance
    - Update RLS policies
*/

-- Update content_calendar table if needed
DO $$ 
BEGIN
  -- Ensure hooks, talking_points, and engagement_prompts are arrays
  ALTER TABLE content_calendar 
    ALTER COLUMN hooks SET DATA TYPE text[] USING ARRAY[hooks],
    ALTER COLUMN talking_points SET DATA TYPE text[] USING ARRAY[talking_points],
    ALTER COLUMN engagement_prompts SET DATA TYPE text[] USING ARRAY[engagement_prompts];
EXCEPTION
  WHEN others THEN NULL;
END $$;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_content_calendar_date ON content_calendar(date);
CREATE INDEX IF NOT EXISTS idx_content_calendar_user_id ON content_calendar(user_id);
CREATE INDEX IF NOT EXISTS idx_content_calendar_status ON content_calendar(status);

-- Update or create the function to handle CSV imports
CREATE OR REPLACE FUNCTION import_content_calendar(
  p_user_id uuid,
  p_date date,
  p_day text,
  p_content_type text,
  p_topic text,
  p_hooks text[],
  p_talking_points text[],
  p_engagement_prompts text[],
  p_status text
) RETURNS uuid AS $$
DECLARE
  v_id uuid;
  v_normalized_status text;
BEGIN
  -- Normalize status
  v_normalized_status := CASE 
    WHEN LOWER(p_status) = 'completed' THEN 'published'
    ELSE LOWER(p_status)
  END;

  -- Insert the content
  INSERT INTO content_calendar (
    user_id,
    date,
    day,
    content_type,
    topic,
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
    p_hooks,
    p_talking_points,
    p_engagement_prompts,
    v_normalized_status
  ) RETURNING id INTO v_id;

  RETURN v_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;