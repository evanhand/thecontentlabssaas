-- Create table for application settings
CREATE TABLE app_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  value text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- Create policy for admin access
CREATE POLICY "Allow admin access to app settings"
  ON app_settings
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Insert Edge Function URL
INSERT INTO app_settings (key, value)
VALUES ('edge_function_url', 'https://jzhpazqyoceojfvjhpoo.functions.supabase.co')
ON CONFLICT (key) DO UPDATE
SET value = EXCLUDED.value,
    updated_at = now();