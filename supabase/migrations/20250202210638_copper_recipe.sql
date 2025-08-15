-- Add sort_order column to profiles
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS sort_order integer;

-- Update existing profiles with sequential sort order
WITH numbered_profiles AS (
  SELECT id, ROW_NUMBER() OVER (
    ORDER BY created_at
  ) as new_sort_order
  FROM profiles
  WHERE role = 'client'
)
UPDATE profiles
SET sort_order = numbered_profiles.new_sort_order
FROM numbered_profiles
WHERE profiles.id = numbered_profiles.id;

-- Create index for sort_order
CREATE INDEX IF NOT EXISTS idx_profiles_sort_order 
ON profiles(sort_order);

-- Add policy for admins to update sort order
CREATE POLICY "Admins can update sort order"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );