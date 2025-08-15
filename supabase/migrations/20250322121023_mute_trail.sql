-- Drop existing trigger first
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create trigger function for profile creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Create profile with role from metadata
  INSERT INTO public.profiles (
    id,
    email,
    role,
    full_name,
    created_at,
    updated_at
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(
      (NEW.raw_user_meta_data->>'role')::user_role,
      'client'::user_role
    ),
    NEW.raw_user_meta_data->>'full_name',
    now(),
    now()
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Create trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Create default instance if it doesn't exist
INSERT INTO auth.instances (
  id,
  uuid,
  raw_base_config,
  created_at,
  updated_at
)
SELECT 
  gen_random_uuid(),
  gen_random_uuid(),
  '{"site_url": "https://jzhpazqyoceojfvjhpoo.supabase.co", "jwt_exp": 3600}'::jsonb,
  now(),
  now()
WHERE NOT EXISTS (
  SELECT 1 FROM auth.instances LIMIT 1
);

-- Drop and recreate RLS policies
DROP POLICY IF EXISTS "admin_access_all" ON profiles;
DROP POLICY IF EXISTS "users_view_all_profiles" ON profiles;
DROP POLICY IF EXISTS "users_update_own_profile" ON profiles;

-- Create new RLS policies
CREATE POLICY "admin_access_all"
ON profiles
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
  )
);

CREATE POLICY "users_view_all_profiles"
ON profiles
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "users_update_own_profile"
ON profiles
FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());