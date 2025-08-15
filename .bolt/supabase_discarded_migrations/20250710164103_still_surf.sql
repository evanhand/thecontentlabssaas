/*
  # Fix policy creation errors

  1. Changes
    - Add conditional checks before creating policies to prevent "policy already exists" errors
    - Maintain all the same functionality as the previous migration
*/

-- Create setup_wizard table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.setup_wizard (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  status text DEFAULT 'pending'::text NOT NULL CHECK (status = ANY (ARRAY['pending'::text, 'in_progress'::text, 'completed'::text, 'skipped'::text, 'failed'::text])),
  preferred_platform text CHECK ((preferred_platform IS NULL) OR (preferred_platform = ANY (ARRAY['tiktok'::text, 'instagram'::text]))),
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
  questions_complete boolean DEFAULT false
);

-- Create setup_wizard_responses table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.setup_wizard_responses (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  responses jsonb DEFAULT '{}'::jsonb NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  is_submitted boolean DEFAULT false,
  full_name text
);

-- Drop function if it exists to avoid parameter default issues
DROP FUNCTION IF EXISTS public.merge_setup_wizard_responses(uuid, jsonb, boolean);

-- Create function to merge setup_wizard_responses
CREATE FUNCTION public.merge_setup_wizard_responses(
  p_user_id uuid,
  p_responses jsonb,
  p_is_submitted boolean
) RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
  v_existing_id uuid;
  v_full_name text;
BEGIN
  -- Get the user's full name
  SELECT full_name INTO v_full_name FROM profiles WHERE id = p_user_id;
  
  -- Check if a record already exists for this user
  SELECT id INTO v_existing_id FROM setup_wizard_responses WHERE user_id = p_user_id;
  
  IF v_existing_id IS NOT NULL THEN
    -- Update existing record
    UPDATE setup_wizard_responses
    SET 
      responses = responses || p_responses,
      is_submitted = p_is_submitted,
      updated_at = now(),
      full_name = v_full_name
    WHERE id = v_existing_id;
  ELSE
    -- Insert new record
    INSERT INTO setup_wizard_responses (user_id, responses, is_submitted, full_name)
    VALUES (p_user_id, p_responses, p_is_submitted, v_full_name);
  END IF;
END;
$$;

-- Enable RLS on setup_wizard if not already enabled
ALTER TABLE public.setup_wizard ENABLE ROW LEVEL SECURITY;

-- Add policies for setup_wizard with checks to prevent duplicates
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'setup_wizard' AND policyname = 'Admins can insert audit data for any user'
  ) THEN
    CREATE POLICY "Admins can insert audit data for any user" 
      ON public.setup_wizard
      FOR INSERT
      TO authenticated
      WITH CHECK (EXISTS (
        SELECT 1 FROM auth.users
        WHERE auth.users.id = auth.uid() AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
      ));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'setup_wizard' AND policyname = 'Admins can update audit data for any user'
  ) THEN
    CREATE POLICY "Admins can update audit data for any user" 
      ON public.setup_wizard
      FOR UPDATE
      TO authenticated
      USING (EXISTS (
        SELECT 1 FROM auth.users
        WHERE auth.users.id = auth.uid() AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
      ));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'setup_wizard' AND policyname = 'Admins can view all audit data'
  ) THEN
    CREATE POLICY "Admins can view all audit data" 
      ON public.setup_wizard
      FOR SELECT
      TO authenticated
      USING (EXISTS (
        SELECT 1 FROM auth.users
        WHERE auth.users.id = auth.uid() AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
      ));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'setup_wizard' AND policyname = 'Users can insert their own audit data'
  ) THEN
    CREATE POLICY "Users can insert their own audit data" 
      ON public.setup_wizard
      FOR INSERT
      TO authenticated
      WITH CHECK (user_id = auth.uid());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'setup_wizard' AND policyname = 'Users can update their own audit data'
  ) THEN
    CREATE POLICY "Users can update their own audit data" 
      ON public.setup_wizard
      FOR UPDATE
      TO authenticated
      USING (user_id = auth.uid())
      WITH CHECK (user_id = auth.uid());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'setup_wizard' AND policyname = 'Users can view their own audit data'
  ) THEN
    CREATE POLICY "Users can view their own audit data" 
      ON public.setup_wizard
      FOR SELECT
      TO authenticated
      USING (user_id = auth.uid());
  END IF;
END
$$;

-- Enable RLS on setup_wizard_responses
ALTER TABLE public.setup_wizard_responses ENABLE ROW LEVEL SECURITY;

-- Add policies for setup_wizard_responses with checks to prevent duplicates
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'setup_wizard_responses' AND policyname = 'Admins can view all responses'
  ) THEN
    CREATE POLICY "Admins can view all responses" 
      ON public.setup_wizard_responses
      FOR SELECT
      TO authenticated
      USING (EXISTS (
        SELECT 1 FROM auth.users
        WHERE auth.users.id = auth.uid() AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
      ));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'setup_wizard_responses' AND policyname = 'Users can view their own responses'
  ) THEN
    CREATE POLICY "Users can view their own responses" 
      ON public.setup_wizard_responses
      FOR SELECT
      TO authenticated
      USING (user_id = auth.uid());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'setup_wizard_responses' AND policyname = 'Users can insert their own responses'
  ) THEN
    CREATE POLICY "Users can insert their own responses" 
      ON public.setup_wizard_responses
      FOR INSERT
      TO authenticated
      WITH CHECK (user_id = auth.uid());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'setup_wizard_responses' AND policyname = 'Users can update their own responses'
  ) THEN
    CREATE POLICY "Users can update their own responses" 
      ON public.setup_wizard_responses
      FOR UPDATE
      TO authenticated
      USING (user_id = auth.uid())
      WITH CHECK (user_id = auth.uid());
  END IF;
END
$$;

-- Create function to handle duplicates
DROP FUNCTION IF EXISTS handle_setup_wizard_duplicates();
CREATE FUNCTION handle_setup_wizard_duplicates()
RETURNS TRIGGER AS $$
BEGIN
  -- Delete any older records for the same user
  DELETE FROM setup_wizard
  WHERE user_id = NEW.user_id
    AND id != NEW.id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to handle duplicates
DROP TRIGGER IF EXISTS ensure_single_setup_wizard ON public.setup_wizard;
CREATE TRIGGER ensure_single_setup_wizard
AFTER INSERT OR UPDATE ON public.setup_wizard
FOR EACH ROW
EXECUTE FUNCTION handle_setup_wizard_duplicates();

-- Create function to handle response changes
DROP FUNCTION IF EXISTS handle_setup_wizard_response_changes();
CREATE FUNCTION handle_setup_wizard_response_changes()
RETURNS TRIGGER AS $$
BEGIN
  -- Update the setup_wizard record when responses are submitted
  UPDATE setup_wizard
  SET questions_complete = true,
      updated_at = now()
  WHERE user_id = NEW.user_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for response changes
DROP TRIGGER IF EXISTS setup_wizard_response_changes ON public.setup_wizard_responses;
CREATE TRIGGER setup_wizard_response_changes
BEFORE UPDATE OF is_submitted ON public.setup_wizard_responses
FOR EACH ROW
WHEN ((NEW.is_submitted = true) AND (OLD.is_submitted = false))
EXECUTE FUNCTION handle_setup_wizard_response_changes();

-- Create or replace function for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at timestamps if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_setup_wizard_timestamp'
  ) THEN
    CREATE TRIGGER update_setup_wizard_timestamp
    BEFORE UPDATE ON public.setup_wizard
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_setup_wizard_responses_updated_at'
  ) THEN
    CREATE TRIGGER update_setup_wizard_responses_updated_at
    BEFORE UPDATE ON public.setup_wizard_responses
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
  END IF;
END
$$;

-- Migration for existing data (if tables exist)
DO $$
BEGIN
  -- Check if onboarding_audit table exists and copy data if it does
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'onboarding_audit') THEN
    INSERT INTO public.setup_wizard (
      id, user_id, status, preferred_platform, no_content_yet, created_at, updated_at,
      views, likes, comments, shares, saves, video_url, video_thumbnail, caption, hashtags,
      transcript, duration, core_content_idea, hook_text, hook_archetype, hook_effectiveness_notes,
      cta_type, cta_effectiveness, what_is_working, what_is_not_working, questions_complete
    )
    SELECT 
      id, user_id, status, preferred_platform, no_content_yet, created_at, updated_at,
      views, likes, comments, shares, saves, webvideourl, videothumbnail, caption, hashtags,
      transcript, duration, core_content_idea, hook_text, hook_archetype, hook_effectiveness_notes,
      cta_type, cta_effectiveness, what_is_working, what_is_not_working, questions_complete
    FROM public.onboarding_audit
    ON CONFLICT (id) DO NOTHING;
  END IF;

  -- Check if onboarding_responses table exists and copy data if it does
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'onboarding_responses') THEN
    INSERT INTO public.setup_wizard_responses (
      id, user_id, responses, created_at, updated_at, is_submitted, full_name
    )
    SELECT 
      id, user_id, responses, created_at, updated_at, is_submitted, full_name
    FROM public.onboarding_responses
    ON CONFLICT (id) DO NOTHING;
  END IF;
END
$$;