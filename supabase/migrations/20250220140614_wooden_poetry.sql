-- Drop all existing constraints and indexes
ALTER TABLE content_calendar DROP CONSTRAINT IF EXISTS content_calendar_user_id_fkey CASCADE;
DROP INDEX IF EXISTS idx_content_calendar_user_id;
DROP INDEX IF EXISTS idx_content_calendar_milestone;
DROP INDEX IF EXISTS idx_content_calendar_date_milestone;

-- Verify profiles table exists and has proper primary key
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'profiles'
  ) THEN
    RAISE EXCEPTION 'Profiles table does not exist';
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.key_column_usage
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'id'
  ) THEN
    RAISE EXCEPTION 'Profiles table missing id primary key';
  END IF;
END $$;

-- Ensure content_calendar table has the correct schema
ALTER TABLE content_calendar SET SCHEMA public;

-- Add foreign key relationship with explicit schema reference
ALTER TABLE public.content_calendar
ADD CONSTRAINT content_calendar_user_id_fkey
FOREIGN KEY (user_id) REFERENCES public.profiles(id)
ON DELETE CASCADE;

-- Create indexes for better performance
CREATE INDEX idx_content_calendar_user_id
ON public.content_calendar(user_id);

CREATE INDEX idx_content_calendar_milestone
ON public.content_calendar(milestone_type)
WHERE milestone_type IS NOT NULL;

CREATE INDEX idx_content_calendar_date_milestone
ON public.content_calendar(date, milestone_type)
WHERE milestone_type IS NOT NULL;

-- Drop existing policies
DROP POLICY IF EXISTS "Content calendar admin full access" ON content_calendar;
DROP POLICY IF EXISTS "Content calendar user view own" ON content_calendar;
DROP POLICY IF EXISTS "Content calendar admin and team full access" ON content_calendar;
DROP POLICY IF EXISTS "Content calendar client view own" ON content_calendar;

-- Create new policies
CREATE POLICY "Content calendar admin full access"
  ON content_calendar FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Content calendar user view own"
  ON content_calendar FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Force PostgREST to reload its schema cache with explicit schema references
COMMENT ON CONSTRAINT content_calendar_user_id_fkey ON public.content_calendar IS 
'@foreignKey (user_id) REFERENCES public.profiles(id)';

-- Force schema cache reload
NOTIFY pgrst, 'reload schema';
NOTIFY pgrst, 'reload config';

-- Analyze tables to update statistics
ANALYZE public.content_calendar;
ANALYZE public.profiles;

-- Verify the relationship exists and is properly registered
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.table_schema = kcu.table_schema
    WHERE tc.constraint_type = 'FOREIGN KEY'
      AND tc.table_schema = 'public'
      AND tc.table_name = 'content_calendar'
      AND kcu.column_name = 'user_id'
      AND tc.constraint_name = 'content_calendar_user_id_fkey'
  ) THEN
    RAISE EXCEPTION 'Foreign key relationship not created successfully';
  END IF;
END $$;