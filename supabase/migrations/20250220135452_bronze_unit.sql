-- Update storage bucket configuration for PDFs
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('sops', 'sops', true, 52428800, ARRAY['application/pdf'])
ON CONFLICT (id) DO UPDATE
SET public = true,
    file_size_limit = 52428800,
    allowed_mime_types = ARRAY['application/pdf'];

-- Drop all existing policies for the sops bucket
DO $$ 
BEGIN
  -- Drop policies if they exist
  DROP POLICY IF EXISTS "Allow authenticated users to upload files" ON storage.objects;
  DROP POLICY IF EXISTS "Allow public read access" ON storage.objects;
  DROP POLICY IF EXISTS "Allow admin users to delete files" ON storage.objects;
  DROP POLICY IF EXISTS "Allow admin users to upload PDFs" ON storage.objects;
  DROP POLICY IF EXISTS "Allow authenticated users to read PDFs" ON storage.objects;
  DROP POLICY IF EXISTS "Allow admin users to delete PDFs" ON storage.objects;
END $$;

-- Create new policies with unique names
CREATE POLICY "sops_admin_upload_policy"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'sops' AND
  storage.extension(name) = 'pdf' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  )
);

CREATE POLICY "sops_read_policy"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'sops');

CREATE POLICY "sops_admin_delete_policy"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'sops' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  )
);