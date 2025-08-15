/*
# Create onboarding_audit table

1. New Tables
  - `onboarding_audit`
    - `id` (uuid, primary key)
    - `user_id` (uuid, references profiles)
    - `status` (text, default 'pending')
    - `preferred_platform` (text)
    - `no_content_yet` (boolean, default false)
    - `audit_results` (jsonb, default '[]')
    - `created_at` (timestamptz, default now())
    - `updated_at` (timestamptz, default now())

2. Security
  - Enable RLS on `onboarding_audit` table
  - Add policies for authenticated users to manage their own audit data
  - Add policies for admins to manage all audit data
*/

-- Create onboarding_audit table
CREATE TABLE IF NOT EXISTS onboarding_audit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending',
  preferred_platform text,
  no_content_yet boolean DEFAULT false,
  audit_results jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  -- Add constraint to validate status values
  CONSTRAINT onboarding_audit_status_check CHECK (
    status IN ('pending', 'in_progress', 'completed', 'skipped', 'failed')
  ),
  
  -- Add constraint to validate preferred_platform values
  CONSTRAINT onboarding_audit_platform_check CHECK (
    preferred_platform IS NULL OR preferred_platform IN ('tiktok', 'instagram')
  )
);

-- Create index on user_id for faster lookups
CREATE INDEX idx_onboarding_audit_user_id ON onboarding_audit(user_id);

-- Create index on status for filtering
CREATE INDEX idx_onboarding_audit_status ON onboarding_audit(status);

-- Enable Row Level Security
ALTER TABLE onboarding_audit ENABLE ROW LEVEL SECURITY;

-- Create policies for authenticated users
CREATE POLICY "Users can view their own audit data"
  ON onboarding_audit
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own audit data"
  ON onboarding_audit
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own audit data"
  ON onboarding_audit
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Create policies for admins
CREATE POLICY "Admins can view all audit data"
  ON onboarding_audit
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can insert audit data for any user"
  ON onboarding_audit
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update audit data for any user"
  ON onboarding_audit
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Create trigger to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_onboarding_audit_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_onboarding_audit_timestamp
BEFORE UPDATE ON onboarding_audit
FOR EACH ROW
EXECUTE FUNCTION update_onboarding_audit_updated_at();