-- Check content_calendar table structure
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_name = 'content_calendar'
ORDER BY ordinal_position;

-- Check if performance columns exist
SELECT 
  column_name 
FROM information_schema.columns 
WHERE table_name = 'content_calendar' 
  AND column_name IN ('instagram_performance', 'tiktok_performance');

-- Check if update_content_performance function exists
SELECT 
  routine_name,
  data_type as return_type
FROM information_schema.routines
WHERE routine_name = 'update_content_performance'
  AND routine_schema = 'public';