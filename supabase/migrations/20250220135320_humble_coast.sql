-- Add is_submitted column to onboarding_responses
ALTER TABLE onboarding_responses
ADD COLUMN IF NOT EXISTS is_submitted boolean DEFAULT false;

-- Create index for is_submitted column
CREATE INDEX IF NOT EXISTS idx_onboarding_responses_submitted 
ON onboarding_responses(is_submitted);

-- Drop existing policy if it exists
DROP POLICY IF EXISTS "Users can only update non-submitted responses" ON onboarding_responses;

-- Create new policy
CREATE POLICY "Users can only update non-submitted responses"
  ON onboarding_responses
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = user_id 
    AND (NOT is_submitted OR EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    ))
  )
  WITH CHECK (
    auth.uid() = user_id
    AND (NOT is_submitted OR EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    ))
  );