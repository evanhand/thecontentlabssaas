-- Drop existing relationship
ALTER TABLE content_calendar DROP CONSTRAINT IF EXISTS content_calendar_user_id_fkey CASCADE;
DROP INDEX IF EXISTS idx_content_calendar_user_id;

-- Ensure both tables are in public schema and user_id is not null
ALTER TABLE content_calendar SET SCHEMA public;
ALTER TABLE content_calendar ALTER COLUMN user_id SET NOT NULL;

-- Add the foreign key constraint with explicit schema references
ALTER TABLE public.content_calendar
ADD CONSTRAINT content_calendar_user_id_fkey
FOREIGN KEY (user_id) REFERENCES public.profiles(id)
ON DELETE CASCADE;

-- Create index for the foreign key
CREATE INDEX idx_content_calendar_user_id
ON public.content_calendar(user_id);

-- Add explicit comment for PostgREST
COMMENT ON CONSTRAINT content_calendar_user_id_fkey ON public.content_calendar IS 
'@foreignKey (user_id) REFERENCES public.profiles(id)';

-- Add explicit comment on the relationship
COMMENT ON TABLE public.content_calendar IS 
'@name content_calendar
@foreignKey (user_id) references public.profiles(id)';

-- Force schema cache reload
SELECT pg_notify('pgrst', 'reload schema');

-- Verify the relationship
DO $$ 
BEGIN
  -- Check if the constraint exists
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu 
      ON tc.constraint_name = kcu.constraint_name
    WHERE tc.table_schema = 'public'
      AND tc.table_name = 'content_calendar'
      AND tc.constraint_type = 'FOREIGN KEY'
      AND kcu.column_name = 'user_id'
  ) THEN
    RAISE EXCEPTION 'Foreign key constraint not found';
  END IF;
END $$;