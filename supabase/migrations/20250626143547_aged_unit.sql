/*
  # Fix audit_analysis table audit_id column

  1. Changes
    - Ensure audit_id column exists in audit_analysis table
    - Add foreign key constraint if missing
    - Update any existing data if needed

  2. Security
    - Maintain existing RLS policies
*/

-- Check if audit_id column exists, if not add it
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'audit_analysis' AND column_name = 'audit_id'
  ) THEN
    ALTER TABLE audit_analysis ADD COLUMN audit_id text;
  END IF;
END $$;

-- Ensure the foreign key constraint exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'audit_analysis_audit_id_fkey'
    AND table_name = 'audit_analysis'
  ) THEN
    ALTER TABLE audit_analysis 
    ADD CONSTRAINT audit_analysis_audit_id_fkey 
    FOREIGN KEY (audit_id) REFERENCES content_audits(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Create index for better query performance if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE indexname = 'idx_audit_analysis_audit_id'
  ) THEN
    CREATE INDEX idx_audit_analysis_audit_id ON audit_analysis(audit_id);
  END IF;
END $$;