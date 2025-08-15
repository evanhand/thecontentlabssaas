-- Drop existing policies that might conflict
DROP POLICY IF EXISTS "Admins can update sort order" ON profiles;
DROP POLICY IF EXISTS "Enable update for users" ON profiles;

-- Create a new comprehensive update policy
CREATE POLICY "Enable profile updates"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (
    -- Users can update their own profile OR admins can update any profile
    auth.uid() = id OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    -- Same conditions for the check phase
    auth.uid() = id OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Ensure sort_order column exists and has an index
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'sort_order'
  ) THEN
    ALTER TABLE profiles ADD COLUMN sort_order integer;
    CREATE INDEX IF NOT EXISTS idx_profiles_sort_order ON profiles(sort_order);
  END IF;
END $$;