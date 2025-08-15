/*
  # Onboarding Responses Schema

  1. Changes
    - Creates onboarding_responses table if it doesn't exist
    - Adds RLS policies for user access control
    - Creates indexes for performance
    - Adds trigger for updated_at timestamp

  2. Security
    - Enables RLS
    - Users can only access their own responses
    - Admins can view all responses
*/

-- Create onboarding_responses table if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT FROM pg_tables 
    WHERE schemaname = 'public' 
    AND tablename = 'onboarding_responses'
  ) THEN
    CREATE TABLE onboarding_responses (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
      responses jsonb NOT NULL DEFAULT '{}'::jsonb,
      created_at timestamptz DEFAULT now(),
      updated_at timestamptz DEFAULT now(),
      UNIQUE(user_id)
    );

    -- Enable RLS
    ALTER TABLE onboarding_responses ENABLE ROW LEVEL SECURITY;

    -- Create policies
    CREATE POLICY "Users can view and update their own responses"
      ON onboarding_responses
      FOR ALL
      TO authenticated
      USING (auth.uid() = user_id)
      WITH CHECK (auth.uid() = user_id);

    CREATE POLICY "Admins can view all responses"
      ON onboarding_responses
      FOR SELECT
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM profiles
          WHERE id = auth.uid() AND role = 'admin'
        )
      );

    -- Create index for faster lookups
    CREATE INDEX idx_onboarding_responses_user_id ON onboarding_responses(user_id);
  END IF;
END $$;

-- Create or replace the updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Drop and recreate the trigger to ensure it's up to date
DROP TRIGGER IF EXISTS update_onboarding_responses_updated_at ON onboarding_responses;
CREATE TRIGGER update_onboarding_responses_updated_at
  BEFORE UPDATE ON onboarding_responses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();