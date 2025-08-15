-- Create new tables for setup wizard
CREATE TABLE IF NOT EXISTS setup_wizard (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  status text CHECK (status IN ('pending', 'in_progress', 'completed', 'skipped', 'failed')),
  preferred_platform text CHECK (preferred_platform IS NULL OR preferred_platform IN ('tiktok', 'instagram')),
  no_content_yet boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  views integer,
  likes integer,
  comments integer,
  shares integer,
  saves integer,
  video_url text,
  video_thumbnail text,
  caption text,
  hashtags text,
  transcript text,
  duration text,
  core_content_idea text,
  hook_text text,
  hook_archetype text,
  hook_effectiveness_notes text,
  cta_type text,
  cta_effectiveness text,
  what_is_working jsonb,
  what_is_not_working jsonb,
  questions_complete boolean DEFAULT false,
  following integer,
  fans integer,
  heart integer,
  webvideourl text
);

CREATE TABLE IF NOT EXISTS setup_wizard_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  responses jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  is_submitted boolean DEFAULT false,
  full_name text
);

-- Create new RPC function for merging setup wizard responses
CREATE OR REPLACE FUNCTION merge_setup_wizard_responses(
  p_user_id uuid,
  p_responses jsonb,
  p_is_submitted boolean DEFAULT false
) RETURNS void AS $$
DECLARE
  v_existing_id uuid;
BEGIN
  -- Check if a record already exists for this user
  SELECT id INTO v_existing_id
  FROM setup_wizard_responses
  WHERE user_id = p_user_id;
  
  IF v_existing_id IS NULL THEN
    -- Insert new record
    INSERT INTO setup_wizard_responses (
      user_id,
      responses,
      is_submitted
    ) VALUES (
      p_user_id,
      p_responses,
      p_is_submitted
    );
  ELSE
    -- Update existing record
    UPDATE setup_wizard_responses
    SET 
      responses = p_responses,
      is_submitted = p_is_submitted,
      updated_at = now()
    WHERE user_id = p_user_id;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger functions for the new tables
CREATE OR REPLACE FUNCTION update_setup_wizard_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_setup_wizard_responses_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for the new tables
CREATE TRIGGER update_setup_wizard_timestamp
BEFORE UPDATE ON setup_wizard
FOR EACH ROW
EXECUTE FUNCTION update_setup_wizard_timestamp();

CREATE TRIGGER update_setup_wizard_responses_timestamp
BEFORE UPDATE ON setup_wizard_responses
FOR EACH ROW
EXECUTE FUNCTION update_setup_wizard_responses_timestamp();

-- Create trigger function for handling duplicates
CREATE OR REPLACE FUNCTION handle_setup_wizard_duplicates()
RETURNS TRIGGER AS $$
DECLARE
  duplicate_count integer;
BEGIN
  -- Count how many records exist for this user
  SELECT COUNT(*) INTO duplicate_count
  FROM setup_wizard
  WHERE user_id = NEW.user_id;
  
  -- If there are multiple records, keep only the most recent one
  IF duplicate_count > 1 THEN
    DELETE FROM setup_wizard
    WHERE user_id = NEW.user_id
    AND id != NEW.id;
  END IF;
  
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for handling duplicates
CREATE TRIGGER ensure_single_setup_wizard
AFTER INSERT OR UPDATE ON setup_wizard
FOR EACH ROW
EXECUTE FUNCTION handle_setup_wizard_duplicates();

-- Create trigger function for handling response changes
CREATE OR REPLACE FUNCTION handle_setup_wizard_response_changes()
RETURNS TRIGGER AS $$
BEGIN
  -- Update the setup_wizard table to mark questions as complete
  UPDATE setup_wizard
  SET questions_complete = true
  WHERE user_id = NEW.user_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for handling response changes
CREATE TRIGGER setup_wizard_response_changes
BEFORE UPDATE OF is_submitted ON setup_wizard_responses
FOR EACH ROW
WHEN ((NEW.is_submitted = true) AND (OLD.is_submitted = false))
EXECUTE FUNCTION handle_setup_wizard_response_changes();

-- Add RLS policies to the new tables
ALTER TABLE setup_wizard ENABLE ROW LEVEL SECURITY;
ALTER TABLE setup_wizard_responses ENABLE ROW LEVEL SECURITY;

-- Add policies for setup_wizard
CREATE POLICY "Users can insert their own setup wizard data" 
  ON setup_wizard
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = uid());

CREATE POLICY "Users can update their own setup wizard data" 
  ON setup_wizard
  FOR UPDATE
  TO authenticated
  USING (user_id = uid())
  WITH CHECK (user_id = uid());

CREATE POLICY "Users can view their own setup wizard data" 
  ON setup_wizard
  FOR SELECT
  TO authenticated
  USING (user_id = uid());

-- Add policies for setup_wizard_responses
CREATE POLICY "Users can insert their own setup wizard responses" 
  ON setup_wizard_responses
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = uid());

CREATE POLICY "Users can update their own setup wizard responses" 
  ON setup_wizard_responses
  FOR UPDATE
  TO authenticated
  USING (user_id = uid())
  WITH CHECK (user_id = uid());

CREATE POLICY "Users can view their own setup wizard responses" 
  ON setup_wizard_responses
  FOR SELECT
  TO authenticated
  USING (user_id = uid());

-- Add admin policies
CREATE POLICY "Admins can view all setup wizard data" 
  ON setup_wizard
  FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = uid()
    AND profiles.role = 'admin'
  ));

CREATE POLICY "Admins can update all setup wizard data" 
  ON setup_wizard
  FOR UPDATE
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = uid()
    AND profiles.role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = uid()
    AND profiles.role = 'admin'
  ));

CREATE POLICY "Admins can view all setup wizard responses" 
  ON setup_wizard_responses
  FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = uid()
    AND profiles.role = 'admin'
  ));

CREATE POLICY "Admins can update all setup wizard responses" 
  ON setup_wizard_responses
  FOR UPDATE
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = uid()
    AND profiles.role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = uid()
    AND profiles.role = 'admin'
  ));

-- Copy data from old tables if they exist
DO $$
BEGIN
  -- Check if onboarding_audit table exists
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'onboarding_audit') THEN
    -- Copy data from onboarding_audit to setup_wizard
    EXECUTE 'INSERT INTO setup_wizard 
             SELECT * FROM onboarding_audit 
             ON CONFLICT (id) DO NOTHING';
  END IF;

  -- Check if onboarding_responses table exists
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'onboarding_responses') THEN
    -- Copy data from onboarding_responses to setup_wizard_responses
    EXECUTE 'INSERT INTO setup_wizard_responses 
             SELECT * FROM onboarding_responses 
             ON CONFLICT (id) DO NOTHING';
  END IF;
END $$;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_setup_wizard_user_id ON setup_wizard(user_id);
CREATE INDEX IF NOT EXISTS idx_setup_wizard_status ON setup_wizard(status);
CREATE INDEX IF NOT EXISTS idx_setup_wizard_questions_complete ON setup_wizard(questions_complete);
CREATE INDEX IF NOT EXISTS idx_setup_wizard_preferred_platform ON setup_wizard(preferred_platform) WHERE preferred_platform IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_setup_wizard_responses_user_id ON setup_wizard_responses(user_id);
CREATE INDEX IF NOT EXISTS idx_setup_wizard_responses_submitted ON setup_wizard_responses(is_submitted);