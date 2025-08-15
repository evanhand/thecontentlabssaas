/*
  # Add missing fields to onboarding_audit table

  1. New Fields
    - Added fields for video details: webvideourl, videothumbnail, caption, hashtags, duration
    - Added fields for content analysis: core_content_idea, hook_text, hook_archetype, hook_effectiveness_notes
    - Added fields for CTA analysis: cta_type, cta_effectiveness
  
  2. Security
    - Enable RLS on onboarding_audit table
    - Add policies for users to view their own audit data
*/

-- Add missing fields to onboarding_audit table if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'onboarding_audit' AND column_name = 'webvideourl'
  ) THEN
    ALTER TABLE onboarding_audit ADD COLUMN webvideourl text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'onboarding_audit' AND column_name = 'videothumbnail'
  ) THEN
    ALTER TABLE onboarding_audit ADD COLUMN videothumbnail text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'onboarding_audit' AND column_name = 'caption'
  ) THEN
    ALTER TABLE onboarding_audit ADD COLUMN caption text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'onboarding_audit' AND column_name = 'hashtags'
  ) THEN
    ALTER TABLE onboarding_audit ADD COLUMN hashtags text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'onboarding_audit' AND column_name = 'duration'
  ) THEN
    ALTER TABLE onboarding_audit ADD COLUMN duration text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'onboarding_audit' AND column_name = 'core_content_idea'
  ) THEN
    ALTER TABLE onboarding_audit ADD COLUMN core_content_idea text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'onboarding_audit' AND column_name = 'hook_text'
  ) THEN
    ALTER TABLE onboarding_audit ADD COLUMN hook_text text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'onboarding_audit' AND column_name = 'hook_archetype'
  ) THEN
    ALTER TABLE onboarding_audit ADD COLUMN hook_archetype text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'onboarding_audit' AND column_name = 'hook_effectiveness_notes'
  ) THEN
    ALTER TABLE onboarding_audit ADD COLUMN hook_effectiveness_notes text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'onboarding_audit' AND column_name = 'cta_type'
  ) THEN
    ALTER TABLE onboarding_audit ADD COLUMN cta_type text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'onboarding_audit' AND column_name = 'cta_effectiveness'
  ) THEN
    ALTER TABLE onboarding_audit ADD COLUMN cta_effectiveness text;
  END IF;
END $$;

-- Create index on user_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_onboarding_audit_user_id ON onboarding_audit(user_id);

-- Create index on status for filtering
CREATE INDEX IF NOT EXISTS idx_onboarding_audit_status ON onboarding_audit(status);

-- Ensure RLS is enabled
ALTER TABLE onboarding_audit ENABLE ROW LEVEL SECURITY;

-- Create policies if they don't exist
DO $$
BEGIN
  -- Users can view their own audit data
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

  -- Users can insert their own audit data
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

  -- Users can update their own audit data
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

  -- Admins can view all audit data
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

  -- Admins can update audit data for any user
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'onboarding_audit' AND policyname = 'Admins can update audit data for any user'
  ) THEN
    CREATE POLICY "Admins can update audit data for any user" 
      ON onboarding_audit 
      FOR UPDATE 
      TO authenticated 
      USING (EXISTS (
        SELECT 1 FROM profiles 
        WHERE profiles.id = uid() AND profiles.role = 'admin'
      ));
  END IF;
END $$;