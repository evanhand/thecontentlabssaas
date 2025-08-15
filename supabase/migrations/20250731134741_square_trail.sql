/*
  # Create monthly audit completion check function

  1. New Functions
    - `check_monthly_audit_completion` - Checks if user completed audit this month
  
  2. Purpose
    - Enable free plan users to access Step 5 after completing Step 2 each month
    - Provides robust monthly boundary checking with timezone handling
*/

CREATE OR REPLACE FUNCTION check_monthly_audit_completion(p_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  current_month_start TIMESTAMP WITH TIME ZONE;
  next_month_start TIMESTAMP WITH TIME ZONE;
  audit_completed BOOLEAN;
BEGIN
  -- Calculate the start of the current month and the next month
  current_month_start := date_trunc('month', NOW());
  next_month_start := date_trunc('month', NOW() + INTERVAL '1 month');

  -- Check if there's any 'completed' audit for the user within the current month
  -- Use date_trunc on both sides for exact month comparison
  SELECT EXISTS(
    SELECT 1 FROM audit_analysis
    WHERE user_id = p_user_id
    AND status = 'completed'
    AND date_trunc('month', created_at) = date_trunc('month', NOW())
  ) INTO audit_completed;

  RETURN audit_completed;
END;
$$ LANGUAGE plpgsql;