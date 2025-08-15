-- Create function to properly merge onboarding responses
CREATE OR REPLACE FUNCTION merge_onboarding_responses(
  p_user_id uuid,
  p_responses jsonb,
  p_is_submitted boolean DEFAULT false
)
RETURNS void AS $$
BEGIN
  -- Insert or update responses, merging with existing data
  INSERT INTO onboarding_responses (
    user_id,
    responses,
    is_submitted,
    updated_at
  )
  VALUES (
    p_user_id,
    p_responses,
    p_is_submitted,
    now()
  )
  ON CONFLICT (user_id) 
  DO UPDATE SET
    -- Merge existing responses with new ones
    responses = CASE 
      -- If submitting final version, use new responses
      WHEN p_is_submitted THEN p_responses
      -- Otherwise merge existing with new, new values taking precedence
      ELSE onboarding_responses.responses || p_responses
    END,
    is_submitted = CASE 
      WHEN p_is_submitted THEN true 
      ELSE onboarding_responses.is_submitted
    END,
    updated_at = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update RLS policies to ensure proper access
DROP POLICY IF EXISTS "Users can update non-submitted responses" ON onboarding_responses;

CREATE POLICY "Users can update their responses"
  ON onboarding_responses
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = user_id 
    AND (
      NOT is_submitted 
      OR EXISTS (
        SELECT 1 FROM profiles
        WHERE id = auth.uid() AND role = 'admin'
      )
    )
  )
  WITH CHECK (
    auth.uid() = user_id
    AND (
      NOT is_submitted 
      OR EXISTS (
        SELECT 1 FROM profiles
        WHERE id = auth.uid() AND role = 'admin'
      )
    )
  );

-- Create trigger to ensure responses are properly merged
CREATE OR REPLACE FUNCTION handle_onboarding_response_changes()
RETURNS TRIGGER AS $$
BEGIN
  -- If this is a new response or updating an existing one
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    -- Ensure we're not losing data when updating
    IF TG_OP = 'UPDATE' AND NOT NEW.is_submitted THEN
      NEW.responses = OLD.responses || NEW.responses;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create or replace the trigger
DROP TRIGGER IF EXISTS onboarding_response_changes ON onboarding_responses;
CREATE TRIGGER onboarding_response_changes
  BEFORE INSERT OR UPDATE ON onboarding_responses
  FOR EACH ROW
  EXECUTE FUNCTION handle_onboarding_response_changes();