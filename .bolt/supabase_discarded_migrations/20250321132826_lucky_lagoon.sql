-- Check if auth.instances table exists and has records
SELECT EXISTS (
  SELECT 1 FROM information_schema.tables 
  WHERE table_schema = 'auth' 
  AND table_name = 'instances'
);

SELECT count(*) FROM auth.instances;

-- Check user_role enum type
SELECT t.typname, e.enumlabel
FROM pg_type t 
JOIN pg_enum e ON t.oid = e.enumtypid
WHERE t.typname = 'user_role'
ORDER BY e.enumsortorder;

-- Check profiles table structure
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'profiles';

-- Check auth.users table structure
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'auth'
AND table_name = 'users';

-- Check recent auth errors
SELECT 
  created_at,
  event_type,
  error_code,
  error_message,
  error_details
FROM auth_error_log
WHERE created_at >= NOW() - INTERVAL '1 hour'
ORDER BY created_at DESC;

-- Check if pgcrypto extension is enabled
SELECT EXISTS (
  SELECT 1 FROM pg_extension WHERE extname = 'pgcrypto'
);

-- Check auth functions
SELECT 
  p.proname as function_name,
  pg_get_functiondef(p.oid) as function_definition
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
AND p.proname LIKE '%user%';

-- Check RLS policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public'
AND tablename IN ('profiles', 'auth_audit_log', 'auth_error_log');