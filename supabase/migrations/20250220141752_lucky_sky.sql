-- Drop milestone-related objects
DROP TABLE IF EXISTS milestone_notifications CASCADE;
DROP FUNCTION IF EXISTS check_upcoming_milestones() CASCADE;
DROP FUNCTION IF EXISTS handle_milestone_notification() CASCADE;

-- Remove milestone_type column from content_calendar
ALTER TABLE content_calendar 
DROP COLUMN IF EXISTS milestone_type;

-- Drop milestone-related indexes if they exist
DROP INDEX IF EXISTS idx_content_calendar_milestone;
DROP INDEX IF EXISTS idx_content_calendar_date_milestone;
DROP INDEX IF EXISTS idx_content_calendar_user_id;

-- Ensure the content_calendar table is in the public schema
ALTER TABLE content_calendar SET SCHEMA public;

-- Drop and recreate the foreign key constraint with explicit schema references
ALTER TABLE public.content_calendar 
DROP CONSTRAINT IF EXISTS content_calendar_user_id_fkey CASCADE;

ALTER TABLE public.content_calendar
ADD CONSTRAINT content_calendar_user_id_fkey
FOREIGN KEY (user_id) REFERENCES public.profiles(id)
ON DELETE CASCADE;

-- Create new index for the foreign key with a unique name
CREATE INDEX IF NOT EXISTS content_calendar_user_id_idx_new
ON public.content_calendar(user_id);

-- Add explicit comments for PostgREST
COMMENT ON CONSTRAINT content_calendar_user_id_fkey ON public.content_calendar IS 
'@foreignKey (user_id) REFERENCES public.profiles(id)';

COMMENT ON TABLE public.content_calendar IS 
'@name content_calendar
@foreignKey (user_id) references public.profiles(id)';

-- Force PostgREST to reload its schema cache
NOTIFY pgrst, 'reload schema';