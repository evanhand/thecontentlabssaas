-- Drop existing function if it exists
DROP FUNCTION IF EXISTS merge_onboarding_responses;

-- Create function to properly merge onboarding responses
CREATE OR REPLACE FUNCTION merge_onboarding_responses(
  p_user_id uuid,
  p_responses jsonb,
  p_is_submitted boolean DEFAULT false
)
RETURNS void AS $$
DECLARE
  v_existing_responses jsonb;
  v_merged_responses jsonb;
BEGIN
  -- Get existing responses
  SELECT responses INTO v_existing_responses
  FROM onboarding_responses
  WHERE user_id = p_user_id;

  -- Merge responses
  IF v_existing_responses IS NULL THEN
    v_merged_responses = p_responses;
  ELSE
    v_merged_responses = v_existing_responses || p_responses;
  END IF;

  -- Insert or update
  INSERT INTO onboarding_responses (
    user_id,
    responses,
    is_submitted,
    updated_at
  )
  VALUES (
    p_user_id,
    v_merged_responses,
    p_is_submitted,
    now()
  )
  ON CONFLICT (user_id) 
  DO UPDATE SET
    responses = v_merged_responses,
    is_submitted = CASE 
      WHEN p_is_submitted THEN true 
      ELSE onboarding_responses.is_submitted
    END,
    updated_at = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;