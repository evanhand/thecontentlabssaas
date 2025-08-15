/*
  # Fix PDF Upload Configuration

  1. Changes
    - Update storage bucket configuration for SOPs
    - Set proper MIME type for PDFs
    - Increase file size limit to handle larger PDFs
    - Add proper error handling

  2. Security
    - Maintain existing security policies
    - Keep PDF-only restriction
*/

-- Update the storage bucket configuration with proper PDF handling
UPDATE storage.buckets
SET file_size_limit = 104857600, -- 100MB in bytes
    allowed_mime_types = ARRAY['application/pdf']
WHERE id = 'sops'
AND name = 'sops';

-- Verify the update was successful
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM storage.buckets
    WHERE id = 'sops'
    AND file_size_limit = 104857600
  ) THEN
    RAISE EXCEPTION 'Failed to update storage bucket configuration';
  END IF;
END $$;