/*
  # Add full_name column to onboarding_responses table
  
  1. Changes
    - Add a dedicated full_name column to onboarding_responses table
    - Update the create_onboarding_responses function to use the new column
    - Backfill existing data from profiles table
    
  2. Security
    - Maintain existing RLS policies
    - Ensure proper data migration
*/

-- First drop the trigger, then the function (order matters for dependencies)
DROP TRIGGER IF EXISTS create_onboarding_responses_trigger ON profiles;
DROP FUNCTION IF EXISTS create_onboarding_responses();

-- Add full_name column to onboarding_responses table
ALTER TABLE onboarding_responses
ADD COLUMN IF NOT EXISTS full_name text;

-- Create improved function that includes user's full name
CREATE OR REPLACE FUNCTION create_onboarding_responses()
RETURNS TRIGGER AS $$
BEGIN
  -- Create onboarding responses with full name included
  INSERT INTO onboarding_responses (
    user_id,
    full_name,
    responses,
    is_submitted
  )
  VALUES (
    NEW.id,
    NEW.full_name,
    '{}'::jsonb,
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
UPDATE onboarding_responses
SET full_name = p.full_name
FROM profiles p
WHERE onboarding_responses.user_id = p.id
AND onboarding_responses.full_name IS NULL;