/*
  # Grant Admin Full Access (Fixed)

  1. Changes
    - Grant admin role full access to all tables
    - Add policies for admin to manage all content
    - Add existence checks before creating policies
    - Ensure admin can view and modify all data

  2. Security
    - Enable RLS on all tables
    - Add admin-specific policies
    - Maintain existing policies for other roles
*/

-- Helper function to check if a policy exists
CREATE OR REPLACE FUNCTION policy_exists(policy_name text, table_name text) 
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM pg_policies 
    WHERE policyname = policy_name 
    AND tablename = table_name
  );
END;
$$ LANGUAGE plpgsql;

-- Grant admin access to all tables
DO $$ 
BEGIN
  -- Create role check function if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'check_user_role') THEN
    CREATE OR REPLACE FUNCTION check_user_role(user_id uuid, required_role user_role) 
    RETURNS boolean AS $func$
    BEGIN
      RETURN EXISTS (
        SELECT 1 FROM profiles 
        WHERE id = user_id 
        AND role = required_role
      );
    END;
    $func$ LANGUAGE plpgsql SECURITY DEFINER;
  END IF;

  -- Content Ideas
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can manage all content ideas' AND tablename = 'content_ideas') THEN
    CREATE POLICY "Admins can manage all content ideas" ON content_ideas
      FOR ALL
      TO authenticated
      USING (check_user_role(auth.uid(), 'admin'::user_role))
      WITH CHECK (check_user_role(auth.uid(), 'admin'::user_role));
  END IF;

  -- Content Calendar
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can manage all calendar content' AND tablename = 'content_calendar') THEN
    CREATE POLICY "Admins can manage all calendar content" ON content_calendar
      FOR ALL
      TO authenticated
      USING (check_user_role(auth.uid(), 'admin'::user_role))
      WITH CHECK (check_user_role(auth.uid(), 'admin'::user_role));
  END IF;

  -- Profiles
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can manage all profiles' AND tablename = 'profiles') THEN
    CREATE POLICY "Admins can manage all profiles" ON profiles
      FOR ALL
      TO authenticated
      USING (check_user_role(auth.uid(), 'admin'::user_role))
      WITH CHECK (check_user_role(auth.uid(), 'admin'::user_role));
  END IF;

  -- Messages
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can manage all messages' AND tablename = 'messages') THEN
    CREATE POLICY "Admins can manage all messages" ON messages
      FOR ALL
      TO authenticated
      USING (check_user_role(auth.uid(), 'admin'::user_role))
      WITH CHECK (check_user_role(auth.uid(), 'admin'::user_role));
  END IF;

  -- User Comments
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can manage all user comments' AND tablename = 'user_comments') THEN
    CREATE POLICY "Admins can manage all user comments" ON user_comments
      FOR ALL
      TO authenticated
      USING (check_user_role(auth.uid(), 'admin'::user_role))
      WITH CHECK (check_user_role(auth.uid(), 'admin'::user_role));
  END IF;

  -- Onboarding Responses
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can manage all onboarding responses' AND tablename = 'onboarding_responses') THEN
    CREATE POLICY "Admins can manage all onboarding responses" ON onboarding_responses
      FOR ALL
      TO authenticated
      USING (check_user_role(auth.uid(), 'admin'::user_role))
      WITH CHECK (check_user_role(auth.uid(), 'admin'::user_role));
  END IF;

  -- Social Media Stats
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can manage all social media stats' AND tablename = 'social_media_stats') THEN
    CREATE POLICY "Admins can manage all social media stats" ON social_media_stats
      FOR ALL
      TO authenticated
      USING (check_user_role(auth.uid(), 'admin'::user_role))
      WITH CHECK (check_user_role(auth.uid(), 'admin'::user_role));
  END IF;

END $$;