-- Drop existing policies
DROP POLICY IF EXISTS "Allow admin users to upload PDFs" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to read PDFs" ON storage.objects;
DROP POLICY IF EXISTS "Allow admin users to delete PDFs" ON storage.objects;

-- Create storage policies with proper checks
CREATE POLICY "Allow admin users to upload PDFs"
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

CREATE POLICY "Allow authenticated users to read PDFs"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'sops');

CREATE POLICY "Allow admin users to delete PDFs"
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

-- Ensure the sops bucket exists and has proper configuration
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('sops', 'sops', true, 52428800, ARRAY['application/pdf'])
ON CONFLICT (id) DO UPDATE
SET public = true,
    file_size_limit = 52428800,
    allowed_mime_types = ARRAY['application/pdf'];

-- Drop existing policies on sops table
DROP POLICY IF EXISTS "SOPs viewable by all authenticated users" ON sops;
DROP POLICY IF EXISTS "SOPs editable by admins and team members" ON sops;
DROP POLICY IF EXISTS "Allow authenticated users to view SOPs" ON sops;
DROP POLICY IF EXISTS "Allow admins to manage SOPs" ON sops;

-- Create proper policies for the sops table
CREATE POLICY "Allow authenticated users to view SOPs"
ON sops
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Allow admins to manage SOPs"
ON sops
FOR ALL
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