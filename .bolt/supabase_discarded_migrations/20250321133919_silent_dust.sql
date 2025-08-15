-- Check all requirements for user creation
WITH checks AS (
  -- Check if pgcrypto extension exists
  SELECT 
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
  
  EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'auth_error_log'
  ) as has_error_log_table,
  
  -- Check if required functions exist
  EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'admin_create_user'
  ) as has_create_user_function,
  
  EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'handle_new_user'
  ) as has_handle_user_trigger_function,
  
  -- Check if required trigger exists
  EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'on_auth_user_created'
  ) as has_user_created_trigger,
  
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
   WHERE t.typname = 'user_role') as valid_roles
)
SELECT 
  has_pgcrypto as "Has pgcrypto Extension",
  has_instance as "Has Supabase Instance",
  has_user_role_type as "Has user_role Type",
  has_users_table as "Has auth.users Table",
  has_profiles_table as "Has profiles Table",
  has_error_log_table as "Has Error Log Table",
  has_create_user_function as "Has Create User Function",
  has_handle_user_trigger_function as "Has Trigger Function",
  has_user_created_trigger as "Has User Created Trigger",
  users_columns as "Auth Users Columns",
  profiles_columns as "Profiles Columns",
  valid_roles as "Valid User Roles"
FROM checks;