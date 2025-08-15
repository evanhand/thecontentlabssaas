/*
  # Rename Onboarding Tables to Setup Wizard

  1. Changes
    - Rename `onboarding_audit` table to `setup_wizard`
    - Rename `onboarding_responses` table to `setup_wizard_responses`
    - Update RPC functions to use the new table names
    - Update triggers to use the new table names
*/

-- Rename onboarding_audit table to setup_wizard
ALTER TABLE IF EXISTS public.onboarding_audit RENAME TO setup_wizard;

-- Rename onboarding_responses table to setup_wizard_responses
ALTER TABLE IF EXISTS public.onboarding_responses RENAME TO setup_wizard_responses;

-- Create or replace the merge_setup_wizard_responses function (previously merge_onboarding_responses)
CREATE OR REPLACE FUNCTION public.merge_setup_wizard_responses(
  p_user_id uuid,
  p_responses jsonb,
  p_is_submitted boolean DEFAULT false
) RETURNS void
LANGUAGE plpgsql
AS $function$
BEGIN
  -- Insert or update the responses
  INSERT INTO public.setup_wizard_responses (user_id, responses, is_submitted)
  VALUES (p_user_id, p_responses, p_is_submitted)
  ON CONFLICT (user_id)
  DO UPDATE SET
    responses = setup_wizard_responses.responses || p_responses,
    is_submitted = p_is_submitted,
    updated_at = now();
END;
$function$;

-- Update any triggers that reference the old table names
DO $$
BEGIN
  -- Check if the handle_onboarding_response_changes function exists
  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'handle_onboarding_response_changes') THEN
    -- Create a new function with the updated table references
    CREATE OR REPLACE FUNCTION public.handle_setup_wizard_response_changes()
    RETURNS trigger
    LANGUAGE plpgsql
    AS $function$
    BEGIN
      -- Update the setup_wizard table to mark questions as complete
      UPDATE public.setup_wizard
      SET questions_complete = true
      WHERE user_id = NEW.user_id;
      
      RETURN NEW;
    END;
    $function$;
    
    -- Drop the old trigger if it exists
    DROP TRIGGER IF EXISTS onboarding_response_changes ON public.setup_wizard_responses;
    
    -- Create a new trigger with the updated function
    CREATE TRIGGER setup_wizard_response_changes
    BEFORE UPDATE OF is_submitted ON public.setup_wizard_responses
    FOR EACH ROW
    WHEN ((new.is_submitted = true) AND (old.is_submitted = false))
    EXECUTE FUNCTION public.handle_setup_wizard_response_changes();
  END IF;
  
  -- Check if the handle_onboarding_audit_duplicates function exists
  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'handle_onboarding_audit_duplicates') THEN
    -- Create a new function with the updated table references
    CREATE OR REPLACE FUNCTION public.handle_setup_wizard_duplicates()
    RETURNS trigger
    LANGUAGE plpgsql
    AS $function$
    BEGIN
      -- Delete any older records for the same user
      DELETE FROM public.setup_wizard
      WHERE user_id = NEW.user_id
        AND id != NEW.id;
      
      RETURN NEW;
    END;
    $function$;
    
    -- Drop the old trigger if it exists
    DROP TRIGGER IF EXISTS ensure_single_onboarding_audit ON public.setup_wizard;
    
    -- Create a new trigger with the updated function
    CREATE TRIGGER ensure_single_setup_wizard
    AFTER INSERT OR UPDATE ON public.setup_wizard
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_setup_wizard_duplicates();
  END IF;
END $$;

-- Update any RPC functions that reference the old table names
DO $$
BEGIN
  -- Check if the merge_onboarding_responses function exists and drop it
  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'merge_onboarding_responses') THEN
    DROP FUNCTION IF EXISTS public.merge_onboarding_responses;
  END IF;
END $$;