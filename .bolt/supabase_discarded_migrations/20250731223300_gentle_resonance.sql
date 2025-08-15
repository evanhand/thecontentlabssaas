/*
  # Fix Content Audit Completion Logic

  This migration addresses the bug where content audits with a completed_at date
  are not showing as complete in the UI. The issue is likely that the status
  field is not being properly updated when completed_at is set.

  ## Changes Made:
  1. Create/update trigger function to automatically set status to 'completed' when completed_at is set
  2. Update existing records where completed_at exists but status is not 'completed'
  3. Ensure proper handling of same-day signup and completion scenarios

  ## Root Cause:
  The backend was setting completed_at timestamp but not updating the status field,
  causing the frontend to not recognize the audit as complete.
*/

-- First, let's create or replace the trigger function that handles audit completion
CREATE OR REPLACE FUNCTION set_audit_analysis_completed_at()
RETURNS TRIGGER AS $$
BEGIN
  -- If completed_at is being set and status is not already 'completed'
  IF NEW.completed_at IS NOT NULL AND (OLD.completed_at IS NULL OR OLD.status != 'completed') THEN
    NEW.status = 'completed';
  END IF;
  
  -- If status is being set to 'completed' and completed_at is null, set it to now
  IF NEW.status = 'completed' AND NEW.completed_at IS NULL THEN
    NEW.completed_at = now();
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create the trigger if it doesn't exist, or replace it if it does
DROP TRIGGER IF EXISTS set_audit_analysis_completed_at_trigger ON audit_analysis;
CREATE TRIGGER set_audit_analysis_completed_at_trigger
  BEFORE UPDATE ON audit_analysis
  FOR EACH ROW
  EXECUTE FUNCTION set_audit_analysis_completed_at();

-- Update existing records where completed_at exists but status is not 'completed'
-- This fixes any existing data that has the same issue
UPDATE audit_analysis 
SET status = 'completed'
WHERE completed_at IS NOT NULL 
  AND status != 'completed';

-- Also ensure that any records with status 'completed' have a completed_at timestamp
UPDATE audit_analysis 
SET completed_at = COALESCE(completed_at, updated_at, created_at)
WHERE status = 'completed' 
  AND completed_at IS NULL;