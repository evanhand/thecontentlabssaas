/*
  # Add completed_at column to audit_analysis table and fix RPC functions

  1. Schema Changes
    - Add `completed_at` column to `audit_analysis` table
    - Update existing completed records to set completed_at timestamp

  2. RPC Function Updates
    - Create/update `check_billing_period_audit_completion` function to use completed_at
    - Create/update `check_billing_period_competitor_analysis_completion` function
    - Create/update `check_billing_period_strategy_completion` function  
    - Create/update `check_billing_period_calendar_completion` function

  3. Trigger Updates
    - Add trigger to automatically set completed_at when status changes to 'completed'
*/

-- Add completed_at column to audit_analysis table
ALTER TABLE public.audit_analysis 
ADD COLUMN IF NOT EXISTS completed_at TIMESTAMP WITH TIME ZONE;

-- Update existing completed records to set completed_at based on updated_at
UPDATE public.audit_analysis 
SET completed_at = updated_at 
WHERE status = 'completed' AND completed_at IS NULL;

-- Create or replace the audit completion check function
CREATE OR REPLACE FUNCTION public.check_billing_period_audit_completion(
    p_user_id UUID,
    p_period_start BIGINT,
    p_period_end BIGINT
) RETURNS BOOLEAN AS $$
DECLARE
    start_date TIMESTAMP WITH TIME ZONE;
    end_date TIMESTAMP WITH TIME ZONE;
    completion_count INTEGER;
BEGIN
    -- Convert Unix timestamps to PostgreSQL timestamps
    start_date := to_timestamp(p_period_start);
    end_date := to_timestamp(p_period_end);
    
    -- Check if there's at least one completed audit analysis within the billing period
    SELECT COUNT(*)
    INTO completion_count
    FROM public.audit_analysis
    WHERE user_id = p_user_id
    AND status = 'completed'
    AND completed_at IS NOT NULL
    AND completed_at >= start_date
    AND completed_at <= end_date;
    
    RETURN completion_count > 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create or replace the competitor analysis completion check function
CREATE OR REPLACE FUNCTION public.check_billing_period_competitor_analysis_completion(
    p_user_id UUID,
    p_period_start BIGINT,
    p_period_end BIGINT
) RETURNS BOOLEAN AS $$
DECLARE
    start_date TIMESTAMP WITH TIME ZONE;
    end_date TIMESTAMP WITH TIME ZONE;
    completion_count INTEGER;
BEGIN
    -- Convert Unix timestamps to PostgreSQL timestamps
    start_date := to_timestamp(p_period_start);
    end_date := to_timestamp(p_period_end);
    
    -- Check if there's at least one completed competitor analysis within the billing period
    SELECT COUNT(*)
    INTO completion_count
    FROM public.competitor_analysis_status
    WHERE user_id = p_user_id
    AND status = 'completed'
    AND completed_at IS NOT NULL
    AND completed_at >= start_date
    AND completed_at <= end_date;
    
    RETURN completion_count > 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create or replace the strategy completion check function
CREATE OR REPLACE FUNCTION public.check_billing_period_strategy_completion(
    p_user_id UUID,
    p_period_start BIGINT,
    p_period_end BIGINT
) RETURNS BOOLEAN AS $$
DECLARE
    start_date TIMESTAMP WITH TIME ZONE;
    end_date TIMESTAMP WITH TIME ZONE;
    completion_count INTEGER;
BEGIN
    -- Convert Unix timestamps to PostgreSQL timestamps
    start_date := to_timestamp(p_period_start);
    end_date := to_timestamp(p_period_end);
    
    -- Check if there's at least one completed content strategy within the billing period
    SELECT COUNT(*)
    INTO completion_count
    FROM public.content_strategy
    WHERE user_id = p_user_id
    AND generation_status = 'completed'
    AND created_at >= start_date
    AND created_at <= end_date;
    
    RETURN completion_count > 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create or replace the calendar completion check function
CREATE OR REPLACE FUNCTION public.check_billing_period_calendar_completion(
    p_user_id UUID,
    p_period_start BIGINT,
    p_period_end BIGINT
) RETURNS BOOLEAN AS $$
DECLARE
    start_date TIMESTAMP WITH TIME ZONE;
    end_date TIMESTAMP WITH TIME ZONE;
    completion_count INTEGER;
BEGIN
    -- Convert Unix timestamps to PostgreSQL timestamps
    start_date := to_timestamp(p_period_start);
    end_date := to_timestamp(p_period_end);
    
    -- Check if there's at least one completed calendar generation within the billing period
    SELECT COUNT(*)
    INTO completion_count
    FROM public.calendar_generation_status
    WHERE user_id = p_user_id
    AND status = 'completed'
    AND completed_at IS NOT NULL
    AND completed_at >= start_date
    AND completed_at <= end_date;
    
    RETURN completion_count > 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger function to automatically set completed_at when status changes to 'completed'
CREATE OR REPLACE FUNCTION public.set_audit_analysis_completed_at()
RETURNS TRIGGER AS $$
BEGIN
    -- If status is being changed to 'completed' and completed_at is not already set
    IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') AND NEW.completed_at IS NULL THEN
        NEW.completed_at = NOW();
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for audit_analysis table
DROP TRIGGER IF EXISTS set_audit_analysis_completed_at_trigger ON public.audit_analysis;
CREATE TRIGGER set_audit_analysis_completed_at_trigger
    BEFORE UPDATE ON public.audit_analysis
    FOR EACH ROW
    EXECUTE FUNCTION public.set_audit_analysis_completed_at();

-- Create trigger function for competitor_analysis_status
CREATE OR REPLACE FUNCTION public.set_competitor_analysis_completed_at()
RETURNS TRIGGER AS $$
BEGIN
    -- If status is being changed to 'completed' and completed_at is not already set
    IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') AND NEW.completed_at IS NULL THEN
        NEW.completed_at = NOW();
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for competitor_analysis_status table
DROP TRIGGER IF EXISTS set_competitor_analysis_completed_at_trigger ON public.competitor_analysis_status;
CREATE TRIGGER set_competitor_analysis_completed_at_trigger
    BEFORE UPDATE ON public.competitor_analysis_status
    FOR EACH ROW
    EXECUTE FUNCTION public.set_competitor_analysis_completed_at();

-- Create trigger function for calendar_generation_status
CREATE OR REPLACE FUNCTION public.set_calendar_generation_completed_at()
RETURNS TRIGGER AS $$
BEGIN
    -- If status is being changed to 'completed' and completed_at is not already set
    IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') AND NEW.completed_at IS NULL THEN
        NEW.completed_at = NOW();
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for calendar_generation_status table
DROP TRIGGER IF EXISTS set_calendar_generation_completed_at_trigger ON public.calendar_generation_status;
CREATE TRIGGER set_calendar_generation_completed_at_trigger
    BEFORE UPDATE ON public.calendar_generation_status
    FOR EACH ROW
    EXECUTE FUNCTION public.set_calendar_generation_completed_at();

-- Update the specific user's existing records to fix the immediate issue
UPDATE public.audit_analysis 
SET completed_at = updated_at 
WHERE user_id = 'c568571e-39a1-48ef-8670-085462b5a74d'
AND status = 'completed' 
AND completed_at IS NULL;

UPDATE public.competitor_analysis_status 
SET completed_at = started_at + INTERVAL '30 minutes' -- Estimate completion time
WHERE user_id = 'c568571e-39a1-48ef-8670-085462b5a74d'
AND status = 'completed' 
AND completed_at IS NULL;

UPDATE public.calendar_generation_status 
SET completed_at = started_at + INTERVAL '30 minutes' -- Estimate completion time
WHERE user_id = 'c568571e-39a1-48ef-8670-085462b5a74d'
AND status = 'completed' 
AND completed_at IS NULL;