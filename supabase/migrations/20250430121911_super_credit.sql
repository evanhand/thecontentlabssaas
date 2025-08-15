/*
  # Update Onboarding Responses to Include User's Full Name
  
  1. Changes
    - Drop the existing trigger first, then the function
    - Create improved function that includes user's full name
    - Recreate the trigger
    - Update existing onboarding responses to include full name
    
  2. Security
    - Maintain existing security model
    - Ensure proper data handling
*/

-- First drop the trigger, then the function (order matters for dependencies)
DROP TRIGGER IF EXISTS create_onboarding_responses_trigger ON profiles;
DROP FUNCTION IF EXISTS create_onboarding_responses();

-- Create improved function that includes user's full name
CREATE OR REPLACE FUNCTION create_onboarding_responses()
RETURNS TRIGGER AS $$
DECLARE
  v_full_name text;
BEGIN
  -- Get the user's full name from profiles
  SELECT full_name INTO v_full_name
  FROM profiles
  WHERE id = NEW.id;
  
  -- Create onboarding responses with full name included
  INSERT INTO onboarding_responses (
    user_id, 
    responses, 
    is_submitted
  )
  VALUES (
    NEW.id, 
    jsonb_build_object('full_name', v_full_name), 
    false
  )
  ON CONFLICT (user_id) DO NOTHING;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Recreate the trigger
CREATE TRIGGER create_onboarding_responses_trigger
  AFTER INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION create_onboarding_responses();

-- Update existing onboarding responses to include full name if missing
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN 
    SELECT 
      o.id, 
      o.user_id, 
      o.responses, 
      p.full_name
    FROM 
      onboarding_responses o
      JOIN profiles p ON o.user_id = p.id
    WHERE 
      (o.responses->>'full_name') IS NULL
      AND p.full_name IS NOT NULL
  LOOP
    UPDATE onboarding_responses
    SET responses = responses || jsonb_build_object('full_name', r.full_name)
    WHERE id = r.id;
  END LOOP;
END;
$$;