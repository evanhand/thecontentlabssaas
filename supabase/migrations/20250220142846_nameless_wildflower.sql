-- Drop existing foreign key if it exists
ALTER TABLE content_calendar DROP CONSTRAINT IF EXISTS content_calendar_user_id_fkey CASCADE;

-- Ensure both tables are in public schema
ALTER TABLE content_calendar SET SCHEMA public;
ALTER TABLE profiles SET SCHEMA public;

-- Make sure user_id is not null
ALTER TABLE content_calendar ALTER COLUMN user_id SET NOT NULL;

-- Add the foreign key constraint with explicit schema references
ALTER TABLE public.content_calendar
ADD CONSTRAINT content_calendar_user_id_fkey
FOREIGN KEY (user_id) REFERENCES public.profiles(id)
ON DELETE CASCADE;

-- Create index for the foreign key
CREATE INDEX content_calendar_user_id_idx_v3
ON public.content_calendar(user_id);

-- Add explicit comments for PostgREST
COMMENT ON TABLE public.content_calendar IS E'@name content_calendar\n@foreignKey (user_id) references profiles(id)';
COMMENT ON COLUMN public.content_calendar.user_id IS E'@foreignKey (profiles.id)';

-- Drop existing policies
DROP POLICY IF EXISTS "Content calendar admin full access" ON content_calendar;
DROP POLICY IF EXISTS "Content calendar user view own" ON content_calendar;

-- Create new policies
CREATE POLICY "Content calendar admin full access"
  ON content_calendar FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Content calendar user view own"
  ON content_calendar FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Force PostgREST to reload its schema cache
NOTIFY pgrst, 'reload schema';

-- Verify the relationship exists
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
  ) THEN
    RAISE EXCEPTION 'Foreign key relationship not created successfully';
  END IF;
END $$;