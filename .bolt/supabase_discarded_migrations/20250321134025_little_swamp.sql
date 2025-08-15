-- Check all requirements for user creation
SELECT 
  -- Check if pgcrypto extension exists
  EXISTS (
    SELECT 1 FROM pg_extension 
    WHERE extname = 'pgcrypto'
  ) as has_pgcrypto,

  -- Check if auth.instances table has records
  EXISTS (
    SELECT 1 FROM auth.instances
  ) as has_instance,

  -- Check if user_role type exists
  EXISTS (
    SELECT 1 FROM pg_type 
    WHERE typname = 'user_role'
  ) as has_user_role_type,

  -- Check if required tables exist
  EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'auth' AND table_name = 'users'
  ) as has_users_table,

  EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'profiles'
  ) as has_profiles_table,

  -- Check if required functions exist
  EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'admin_create_user'
  ) as has_create_user_function,

  -- Get auth.users table structure
  (SELECT json_agg(row_to_json(cols))
   FROM (
     SELECT column_name, data_type, is_nullable
     FROM information_schema.columns
     WHERE table_schema = 'auth' 
     AND table_name = 'users'
     ORDER BY ordinal_position
   ) cols) as users_columns,

  -- Get profiles table structure  
  (SELECT json_agg(row_to_json(cols))
   FROM (
     SELECT column_name, data_type, is_nullable
     FROM information_schema.columns
     WHERE table_schema = 'public' 
     AND table_name = 'profiles'
     ORDER BY ordinal_position
   ) cols) as profiles_columns,

  -- Get valid user roles
  (SELECT array_agg(e.enumlabel)
   FROM pg_enum e
   JOIN pg_type t ON t.oid = e.enumtypid
   WHERE t.typname = 'user_role') as valid_roles,

  -- Check if pgcrypto functions exist
  EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'gen_salt'
  ) as has_gen_salt_function,

  EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'crypt'
  ) as has_crypt_function;