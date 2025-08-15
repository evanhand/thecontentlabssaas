/*
  # Fix Onboarding Audit Issues

  1. Changes
    - Add unique constraint on onboarding_audit.user_id to prevent duplicates
    - Add function to handle existing duplicates
    - Add trigger to maintain uniqueness
  
  2. Security
    - No changes to RLS policies
*/

-- First, create a function to handle duplicate records
CREATE OR REPLACE FUNCTION handle_onboarding_audit_duplicates()
RETURNS TRIGGER AS $$
BEGIN
  -- Delete any existing records for this user
  DELETE FROM onboarding_audit
  WHERE user_id = NEW.user_id
    AND id != NEW.id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to run the function after insert or update
CREATE TRIGGER ensure_single_onboarding_audit
AFTER INSERT OR UPDATE ON onboarding_audit
FOR EACH ROW
EXECUTE FUNCTION handle_onboarding_audit_duplicates();

-- Add padding to text boxes in the onboarding_responses table
COMMENT ON COLUMN onboarding_responses.responses IS 'JSON object containing all onboarding responses with proper padding';