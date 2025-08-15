/*
  # Add updated_at trigger and latest audit function
  
  1. New Functions
     - `update_onboarding_audit_updated_at`: Updates the updated_at timestamp
     - `get_latest_onboarding_audit`: Gets the latest audit record for a user
  
  2. New Triggers
     - `update_onboarding_audit_timestamp`: Updates the updated_at timestamp on record update
*/

-- Drop the trigger if it exists
DROP TRIGGER IF EXISTS update_onboarding_audit_timestamp ON onboarding_audit;

-- Create or replace function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_onboarding_audit_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update the updated_at timestamp
CREATE TRIGGER update_onboarding_audit_timestamp
BEFORE UPDATE ON onboarding_audit
FOR EACH ROW
EXECUTE FUNCTION update_onboarding_audit_updated_at();

-- Create or replace function to get the latest onboarding audit record for a user
CREATE OR REPLACE FUNCTION get_latest_onboarding_audit(p_user_id UUID)
RETURNS SETOF onboarding_audit AS $$
BEGIN
  RETURN QUERY
  SELECT *
  FROM onboarding_audit
  WHERE user_id = p_user_id
  ORDER BY 
    CASE WHEN updated_at IS NOT NULL THEN updated_at ELSE created_at END DESC,
    created_at DESC
  LIMIT 1;
END;
$$ LANGUAGE plpgsql;