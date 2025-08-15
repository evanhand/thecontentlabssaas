/*
  # Enable Step 5 for Free Users After Step 2 Completion

  1. New Functions
    - `check_monthly_audit_completion` - Checks if user completed audit this month
    - `reset_free_plan_calendar_status_monthly` - Resets calendar status monthly for free users

  2. Purpose
    - Allow free plan users to access Step 5 (Calendar Generation) after completing Step 2 (Content Audit) each month
    - Automatically reset access at the beginning of each new month
*/

-- Function to check if a user has completed their content audit for the current month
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
  SELECT EXISTS(
    SELECT 1 FROM audit_analysis
    WHERE user_id = p_user_id
    AND status = 'completed'
    AND created_at >= current_month_start
    AND created_at < next_month_start
  ) INTO audit_completed;

  RETURN audit_completed;
END;
$$ LANGUAGE plpgsql;

-- Function to reset calendar generation status for free users at the start of each month
CREATE OR REPLACE FUNCTION reset_free_plan_calendar_status_monthly()
RETURNS void AS $$
BEGIN
  -- Update calendar_generation_status for free users whose calendar was completed in a previous month
  UPDATE calendar_generation_status cgs
  SET status = 'pending', completed_at = NULL, error_message = NULL
  WHERE cgs.user_id IN (
    SELECT p.id FROM profiles p
    LEFT JOIN stripe_user_subscriptions sus ON p.id = sus.user_id
    WHERE sus.subscription_status IS DISTINCT FROM 'active' OR sus.subscription_status IS NULL
  )
  AND cgs.status = 'completed' -- Only reset if it was completed
  AND date_trunc('month', cgs.completed_at) < date_trunc('month', NOW()); -- Only reset if completed in a previous month
END;
$$ LANGUAGE plpgsql;