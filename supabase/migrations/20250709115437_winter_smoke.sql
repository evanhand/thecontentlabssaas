/*
  # Create function to get latest onboarding audit

  1. New Functions
    - `get_latest_onboarding_audit`: Function to get the most recent onboarding audit record for a user
  
  2. Purpose
    - Ensures consistent retrieval of the latest audit record based on updated_at and created_at
    - Moves the sorting logic to the database for better reliability
*/

-- Create function to get the latest onboarding audit record
CREATE OR REPLACE FUNCTION get_latest_onboarding_audit(p_user_id UUID)
RETURNS SETOF onboarding_audit AS $$
BEGIN
  RETURN QUERY
  SELECT *
  FROM onboarding_audit
  WHERE user_id = p_user_id
  ORDER BY 
    -- First try to sort by updated_at (if not null)
    COALESCE(updated_at, created_at) DESC,
    -- Then by created_at as a tiebreaker
    created_at DESC
  LIMIT 1;
END;
$$ LANGUAGE plpgsql;