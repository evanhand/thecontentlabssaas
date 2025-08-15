/*
  # Create billing period completion check functions

  1. New Functions
    - `check_billing_period_audit_completion` - Check if content audit was completed in billing period
    - `check_billing_period_competitor_analysis_completion` - Check if competitor analysis was completed in billing period  
    - `check_billing_period_strategy_completion` - Check if content strategy was completed in billing period
    - `check_billing_period_calendar_completion` - Check if content calendar was completed in billing period

  2. Security
    - Functions are accessible to authenticated users
    - Each function checks data for the specified user only

  3. Logic
    - Functions check if relevant data exists within the specified billing period
    - Returns boolean true/false for completion status
*/

-- Function to check if content audit was completed in billing period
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

-- Function to check if competitor analysis was completed in billing period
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

-- Function to check if content strategy was completed in billing period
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

-- Function to check if content calendar was completed in billing period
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

-- Grant execute permissions to authenticated users
GRANT EXECUTE ON FUNCTION public.check_billing_period_audit_completion(uuid, bigint, bigint) TO authenticated;
GRANT EXECUTE ON FUNCTION public.check_billing_period_competitor_analysis_completion(uuid, bigint, bigint) TO authenticated;
GRANT EXECUTE ON FUNCTION public.check_billing_period_strategy_completion(uuid, bigint, bigint) TO authenticated;
GRANT EXECUTE ON FUNCTION public.check_billing_period_calendar_completion(uuid, bigint, bigint) TO authenticated;