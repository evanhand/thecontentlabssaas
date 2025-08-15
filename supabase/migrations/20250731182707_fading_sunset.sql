/*
  # Update audit completion logic to use billing periods

  1. New Function
    - `check_billing_period_audit_completion` - checks if audit was completed within a specific billing period
    - Takes user_id, period_start, and period_end as parameters
    - Uses updated_at timestamp to determine when audit was completed

  2. Changes
    - Replaces calendar month logic with billing period logic
    - Ensures audit completion is tied to subscription billing cycles
    - Prevents users from needing new audits at calendar month boundaries
*/

-- Create new function that checks audit completion within billing period
CREATE OR REPLACE FUNCTION check_billing_period_audit_completion(
  p_user_id uuid,
  p_period_start bigint,
  p_period_end bigint
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  audit_exists boolean := false;
BEGIN
  -- Convert Unix timestamps to timestamp with time zone
  -- and check if any audit_analysis record was completed within the billing period
  SELECT EXISTS (
    SELECT 1 
    FROM audit_analysis 
    WHERE user_id = p_user_id 
      AND status = 'completed'
      AND updated_at >= to_timestamp(p_period_start)
      AND updated_at <= to_timestamp(p_period_end)
  ) INTO audit_exists;
  
  RETURN audit_exists;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION check_billing_period_audit_completion(uuid, bigint, bigint) TO authenticated;