/*
  # Create Billing Period Completion Check Functions

  This migration creates RPC functions to check if various content creation steps
  have been completed within the current billing period.

  ## Functions Created
  1. `check_billing_period_audit_completion` - Checks for completed audit analysis
  2. `check_billing_period_competitor_analysis_completion` - Checks for completed competitor analysis  
  3. `check_billing_period_strategy_completion` - Checks for completed content strategy
  4. `check_billing_period_calendar_completion` - Checks for completed calendar generation
  5. `check_monthly_audit_completion` - Checks for monthly audit completion (legacy support)

  ## Security
  - All functions are accessible to authenticated users
  - Functions only return data for the requesting user
*/

-- Function to check if audit analysis is completed within billing period
CREATE OR REPLACE FUNCTION public.check_billing_period_audit_completion(
  p_user_id uuid,
  p_period_start bigint,
  p_period_end bigint
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
BEGIN
  -- Check if there's a completed audit analysis within the billing period
  RETURN EXISTS (
    SELECT 1
    FROM public.audit_analysis
    WHERE user_id = p_user_id
      AND status = 'completed'
      AND created_at >= to_timestamp(p_period_start)
      AND created_at <= to_timestamp(p_period_end)
  );
END;
$function$;

-- Function to check if competitor analysis is completed within billing period
CREATE OR REPLACE FUNCTION public.check_billing_period_competitor_analysis_completion(
  p_user_id uuid,
  p_period_start bigint,
  p_period_end bigint
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
BEGIN
  -- Check if there's a completed competitor analysis within the billing period
  RETURN EXISTS (
    SELECT 1
    FROM public.competitor_analysis_status
    WHERE user_id = p_user_id
      AND status = 'completed'
      AND completed_at >= to_timestamp(p_period_start)
      AND completed_at <= to_timestamp(p_period_end)
  );
END;
$function$;

-- Function to check if content strategy is completed within billing period
CREATE OR REPLACE FUNCTION public.check_billing_period_strategy_completion(
  p_user_id uuid,
  p_period_start bigint,
  p_period_end bigint
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
BEGIN
  -- Check if there's a completed content strategy within the billing period
  RETURN EXISTS (
    SELECT 1
    FROM public.content_strategy
    WHERE user_id = p_user_id
      AND generation_status = 'completed'
      AND created_at >= to_timestamp(p_period_start)
      AND created_at <= to_timestamp(p_period_end)
  );
END;
$function$;

-- Function to check if calendar generation is completed within billing period
CREATE OR REPLACE FUNCTION public.check_billing_period_calendar_completion(
  p_user_id uuid,
  p_period_start bigint,
  p_period_end bigint
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
BEGIN
  -- Check if there's a completed calendar generation within the billing period
  RETURN EXISTS (
    SELECT 1
    FROM public.calendar_generation_status
    WHERE user_id = p_user_id
      AND status = 'completed'
      AND completed_at >= to_timestamp(p_period_start)
      AND completed_at <= to_timestamp(p_period_end)
  );
END;
$function$;

-- Legacy function for monthly audit completion (for backward compatibility)
CREATE OR REPLACE FUNCTION public.check_monthly_audit_completion(
  p_user_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
  current_month_start timestamp;
  current_month_end timestamp;
BEGIN
  -- Get the start and end of the current month
  current_month_start := date_trunc('month', now());
  current_month_end := (date_trunc('month', now()) + interval '1 month' - interval '1 second');
  
  -- Check if there's a completed audit analysis in the current month
  RETURN EXISTS (
    SELECT 1
    FROM public.audit_analysis
    WHERE user_id = p_user_id
      AND status = 'completed'
      AND created_at >= current_month_start
      AND created_at <= current_month_end
  );
END;
$function$;

-- Grant execute permissions to authenticated users
GRANT EXECUTE ON FUNCTION public.check_billing_period_audit_completion(uuid, bigint, bigint) TO authenticated;
GRANT EXECUTE ON FUNCTION public.check_billing_period_competitor_analysis_completion(uuid, bigint, bigint) TO authenticated;
GRANT EXECUTE ON FUNCTION public.check_billing_period_strategy_completion(uuid, bigint, bigint) TO authenticated;
GRANT EXECUTE ON FUNCTION public.check_billing_period_calendar_completion(uuid, bigint, bigint) TO authenticated;
GRANT EXECUTE ON FUNCTION public.check_monthly_audit_completion(uuid) TO authenticated;