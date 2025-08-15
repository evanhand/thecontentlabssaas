/*
  # Add onboarding audit results structure

  1. New Tables
    - None (using existing onboarding_audit table)
  
  2. Security
    - Add policies for onboarding_audit table to ensure users can only view their own data
*/

-- Add policies to onboarding_audit table if they don't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'onboarding_audit' AND policyname = 'Users can view their own audit data'
  ) THEN
    CREATE POLICY "Users can view their own audit data" 
      ON onboarding_audit
      FOR SELECT
      TO authenticated
      USING (user_id = uid());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'onboarding_audit' AND policyname = 'Users can update their own audit data'
  ) THEN
    CREATE POLICY "Users can update their own audit data" 
      ON onboarding_audit
      FOR UPDATE
      TO authenticated
      USING (user_id = uid())
      WITH CHECK (user_id = uid());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'onboarding_audit' AND policyname = 'Users can insert their own audit data'
  ) THEN
    CREATE POLICY "Users can insert their own audit data" 
      ON onboarding_audit
      FOR INSERT
      TO authenticated
      WITH CHECK (user_id = uid());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'onboarding_audit' AND policyname = 'Admins can view all audit data'
  ) THEN
    CREATE POLICY "Admins can view all audit data" 
      ON onboarding_audit
      FOR SELECT
      TO authenticated
      USING (EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = uid() AND profiles.role = 'admin'
      ));
  END IF;
END $$;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_onboarding_audit_user_id ON onboarding_audit(user_id);
CREATE INDEX IF NOT EXISTS idx_onboarding_audit_status ON onboarding_audit(status);
CREATE INDEX IF NOT EXISTS idx_onboarding_audit_platform ON onboarding_audit(preferred_platform) WHERE preferred_platform IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_onboarding_audit_videothumbnail ON onboarding_audit(videothumbnail) WHERE videothumbnail IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_onboarding_audit_webvideourl ON onboarding_audit(webvideourl) WHERE webvideourl IS NOT NULL;