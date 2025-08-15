-- Force PostgREST to reload its schema cache
SELECT pg_notify('pgrst', 'reload schema');
SELECT pg_notify('pgrst', 'reload config');

-- Ensure the content_calendar table is in the public schema
ALTER TABLE content_calendar SET SCHEMA public;

-- Re-add the foreign key constraint with explicit schema references
ALTER TABLE public.content_calendar DROP CONSTRAINT IF EXISTS content_calendar_user_id_fkey CASCADE;
ALTER TABLE public.content_calendar
ADD CONSTRAINT content_calendar_user_id_fkey
FOREIGN KEY (user_id) REFERENCES public.profiles(id)
ON DELETE CASCADE;

-- Add explicit comment for PostgREST to recognize the relationship
COMMENT ON CONSTRAINT content_calendar_user_id_fkey ON public.content_calendar IS 
'@foreignKey (user_id) REFERENCES public.profiles(id)';

-- Add explicit comment on the table for PostgREST
COMMENT ON TABLE public.content_calendar IS 
'@name content_calendar
@foreignKey (user_id) references public.profiles(id)';

-- Force another schema reload to ensure changes are picked up
SELECT pg_notify('pgrst', 'reload schema');