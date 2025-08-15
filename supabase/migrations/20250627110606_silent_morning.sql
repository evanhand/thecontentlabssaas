/*
  # Fix RLS policies for audit_analysis table

  1. Security
    - Enable RLS on audit_analysis table if not already enabled
    - Add policies for users to view their own audit analyses
    - Add policies for admins to manage all audit analyses
*/

-- Enable Row Level Security if not already enabled
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_tables 
    WHERE schemaname = 'public' 
    AND tablename = 'audit_analysis' 
    AND rowsecurity = true
  ) THEN
    ALTER TABLE audit_analysis ENABLE ROW LEVEL SECURITY;
  END IF;
END $$;

-- Create policy for users to view their own audit analyses if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'audit_analysis' 
    AND policyname = 'Users can view their own audit analyses'
  ) THEN
    CREATE POLICY "Users can view their own audit analyses"
      ON audit_analysis
      FOR SELECT
      TO authenticated
      USING (user_id = auth.uid());
  END IF;
END $$;

-- Create policy for admins to view all audit analyses if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'audit_analysis' 
    AND policyname = 'Admins can view all audit analyses'
  ) THEN
    CREATE POLICY "Admins can view all audit analyses"
      ON audit_analysis
      FOR ALL
      TO authenticated
      USING (EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
      ));
  END IF;
END $$;