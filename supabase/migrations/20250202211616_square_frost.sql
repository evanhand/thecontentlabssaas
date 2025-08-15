-- Create function to automatically create onboarding responses
CREATE OR REPLACE FUNCTION create_onboarding_responses()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO onboarding_responses (user_id, responses, is_submitted)
  VALUES (NEW.id, '{}'::jsonb, false)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to create onboarding responses when a new profile is created
DROP TRIGGER IF EXISTS create_onboarding_responses_trigger ON profiles;
CREATE TRIGGER create_onboarding_responses_trigger
  AFTER INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION create_onboarding_responses();

-- Create any missing onboarding responses for existing profiles
INSERT INTO onboarding_responses (user_id, responses, is_submitted)
SELECT id, '{}'::jsonb, false
FROM profiles
WHERE NOT EXISTS (
  SELECT 1 FROM onboarding_responses WHERE user_id = profiles.id
);