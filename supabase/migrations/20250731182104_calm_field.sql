/*
  # Update Monthly Audit Completion Function

  Updates the check_monthly_audit_completion RPC function to use updated_at instead of created_at
  for determining if an audit was completed within the current month.

  ## Changes
  - Modified WHERE clause to filter by updated_at instead of created_at
  - This ensures audits completed in the current month show as "Completed This Month"
  - Preserves created_at for determining the original strategy month
*/

CREATE OR REPLACE FUNCTION check_monthly_audit_completion(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM audit_analysis 
    WHERE user_id = p_user_id 
      AND status = 'completed'
      AND updated_at >= date_trunc('month', NOW()) 
      AND updated_at < date_trunc('month', NOW()) + INTERVAL '1 month'
  );
END;
$$;