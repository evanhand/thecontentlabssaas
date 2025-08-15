-- Create error logging table
CREATE TABLE IF NOT EXISTS auth_error_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  error_code text,
  error_message text,
  error_details jsonb,
  metadata jsonb,
  created_at timestamptz DEFAULT now(),
  ip_address text,
  user_agent text
);

-- Enable RLS
ALTER TABLE auth_error_log ENABLE ROW LEVEL SECURITY;

-- Only admins can view error logs
CREATE POLICY "Admins can view error logs"
  ON auth_error_log
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_auth_error_log_event_type 
ON auth_error_log(event_type);

CREATE INDEX IF NOT EXISTS idx_auth_error_log_created_at 
ON auth_error_log(created_at);