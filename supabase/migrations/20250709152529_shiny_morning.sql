/*
  # Update onboarding audit trigger

  1. Changes
    - Add trigger to update questions_complete field when onboarding_responses is submitted
    - Ensure onboarding_audit status is properly updated when responses are submitted
*/

-- Create a function to handle onboarding response changes
CREATE OR REPLACE FUNCTION handle_onboarding_response_changes()
RETURNS TRIGGER AS $$
BEGIN
  -- If is_submitted is true, update the onboarding_audit record
  IF NEW.is_submitted = true THEN
    -- Update the onboarding_audit record to set questions_complete to true
    UPDATE onboarding_audit
    SET questions_complete = true
    WHERE user_id = NEW.user_id;
    
    -- Also ensure the status is 'in_progress' if it was 'pending'
    UPDATE onboarding_audit
    SET status = 'in_progress'
    WHERE user_id = NEW.user_id AND status = 'pending';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop the existing trigger if it exists
DROP TRIGGER IF EXISTS onboarding_response_changes ON onboarding_responses;

-- Create the trigger
CREATE TRIGGER onboarding_response_changes
BEFORE UPDATE OF is_submitted ON onboarding_responses
FOR EACH ROW
WHEN (NEW.is_submitted = true AND OLD.is_submitted = false)
EXECUTE FUNCTION handle_onboarding_response_changes();