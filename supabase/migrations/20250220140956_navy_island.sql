-- Drop all existing constraints and indexes
ALTER TABLE content_calendar DROP CONSTRAINT IF EXISTS content_calendar_user_id_fkey CASCADE;
DROP INDEX IF EXISTS idx_content_calendar_user_id;

-- Ensure content_calendar table has the correct schema
ALTER TABLE content_calendar SET SCHEMA public;

-- Add foreign key relationship with explicit schema reference
ALTER TABLE public.content_calendar
ADD CONSTRAINT content_calendar_user_id_fkey
FOREIGN KEY (user_id) REFERENCES public.profiles(id)
ON DELETE CASCADE;

-- Create index for better performance
CREATE INDEX idx_content_calendar_user_id
ON public.content_calendar(user_id);

-- Add explicit comment for PostgREST to recognize the relationship
COMMENT ON CONSTRAINT content_calendar_user_id_fkey ON public.content_calendar IS 
'@foreignKey (user_id) REFERENCES public.profiles(id)';

-- Force schema cache reload
NOTIFY pgrst, 'reload schema';
NOTIFY pgrst, 'reload config';

-- Analyze tables to update statistics
ANALYZE public.content_calendar;
ANALYZE public.profiles;