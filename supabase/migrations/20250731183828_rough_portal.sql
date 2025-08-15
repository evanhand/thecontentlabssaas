/*
  # Create billing period completion check functions

  1. New Functions
    - `check_billing_period_competitor_analysis_completion` - Check if competitor analysis completed in billing period
    - `check_billing_period_strategy_completion` - Check if content strategy completed in billing period  
    - `check_billing_period_calendar_completion` - Check if calendar generation completed in billing period

  2. Purpose
    - Ensure all strategy steps are marked complete only within current billing period
    - Consistent logic across all steps for per-billing-period completion tracking
*/

-- Function to check competitor analysis completion within billing period
CREATE OR REPLACE FUNCTION check_billing_period_competitor_analysis_completion(
  p_user_id UUID,
  p_period_start BIGINT,
  p_period_end BIGINT
) RETURNS BOOLEAN AS $$
DECLARE
  period_start_timestamp TIMESTAMPTZ;
  period_end_timestamp TIMESTAMPTZ;
  completed_analysis_count INTEGER;
BEGIN
  -- Convert Unix timestamps to PostgreSQL timestamps
  period_start_timestamp := to_timestamp(p_period_start);
  period_end_timestamp := to_timestamp(p_period_end);
  
  -- Check if there's a completed competitor analysis within the billing period
  SELECT COUNT(*)
  INTO completed_analysis_count
  FROM competitor_analysis_status
  WHERE user_id = p_user_id
    AND status = 'completed'
    AND completed_at >= period_start_timestamp
    AND completed_at <= period_end_timestamp;
  
  RETURN completed_analysis_count > 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check content strategy completion within billing period
CREATE OR REPLACE FUNCTION check_billing_period_strategy_completion(
  p_user_id UUID,
  p_period_start BIGINT,
  p_period_end BIGINT
) RETURNS BOOLEAN AS $$
DECLARE
  period_start_timestamp TIMESTAMPTZ;
  period_end_timestamp TIMESTAMPTZ;
  completed_strategy_count INTEGER;
BEGIN
  -- Convert Unix timestamps to PostgreSQL timestamps
  period_start_timestamp := to_timestamp(p_period_start);
  period_end_timestamp := to_timestamp(p_period_end);
  
  -- Check if there's a completed content strategy within the billing period
  SELECT COUNT(*)
  INTO completed_strategy_count
  FROM content_strategy
  WHERE user_id = p_user_id
    AND generation_status = 'completed'
    AND updated_at >= period_start_timestamp
    AND updated_at <= period_end_timestamp;
  
  RETURN completed_strategy_count > 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check calendar generation completion within billing period
CREATE OR REPLACE FUNCTION check_billing_period_calendar_completion(
  p_user_id UUID,
  p_period_start BIGINT,
  p_period_end BIGINT
) RETURNS BOOLEAN AS $$
DECLARE
  period_start_timestamp TIMESTAMPTZ;
  period_end_timestamp TIMESTAMPTZ;
  completed_calendar_count INTEGER;
BEGIN
  -- Convert Unix timestamps to PostgreSQL timestamps
  period_start_timestamp := to_timestamp(p_period_start);
  period_end_timestamp := to_timestamp(p_period_end);
  
  -- Check if there's a completed calendar generation within the billing period
  SELECT COUNT(*)
  INTO completed_calendar_count
  FROM calendar_generation_status
  WHERE user_id = p_user_id
    AND status = 'completed'
    AND completed_at >= period_start_timestamp
    AND completed_at <= period_end_timestamp;
  
  RETURN completed_calendar_count > 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;