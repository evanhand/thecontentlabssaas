/*
  # Check and Add Role Column Migration
  
  1. Changes
    - Check if 'role' column exists in profiles table
    - Add role column if missing with proper defaults
    - Verify column creation
  
  2. Safety Measures
    - Use IF NOT EXISTS checks
    - Handle errors gracefully
    - Verify changes
*/

-- First check if the profiles table exists
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'profiles'
  ) THEN
    RAISE EXCEPTION 'Table "profiles" does not exist';
  END IF;
END $$;

-- Check if role column exists and add if missing
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public'
    AND table_name = 'profiles'
    AND column_name = 'role'
  ) THEN
    -- Add role column with default value
    ALTER TABLE profiles 
    ADD COLUMN role VARCHAR(50) NOT NULL DEFAULT 'user';
    
    -- Verify column was added successfully
    IF NOT EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_schema = 'public'
      AND table_name = 'profiles'
      AND column_name = 'role'
    ) THEN
      RAISE EXCEPTION 'Failed to add role column';
    END IF;
    
    RAISE NOTICE 'Role column added successfully';
  ELSE
    RAISE NOTICE 'Role column already exists';
  END IF;
END $$;

-- Return the updated table structure
SELECT 
  column_name,
  data_type,
  character_maximum_length,
  column_default,
  is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'profiles'
ORDER BY ordinal_position;