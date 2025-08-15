-- Create milestone notification settings table
CREATE TABLE milestone_notification_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  enabled boolean DEFAULT true,
  notification_days_before integer DEFAULT 7 CHECK (notification_days_before > 0),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE milestone_notification_settings ENABLE ROW LEVEL SECURITY;

-- Create policy for admin access
CREATE POLICY "Allow admin access to notification settings"
  ON milestone_notification_settings
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Update the milestone notification check function to use settings
CREATE OR REPLACE FUNCTION check_upcoming_milestones()
RETURNS void AS $$
DECLARE
  v_admin_email text;
  v_notification_days integer;
  v_client record;
  v_milestone record;
BEGIN
  -- Get admin email and notification days
  SELECT 
    p.email,
    COALESCE(mns.notification_days_before, 7)
  INTO 
    v_admin_email,
    v_notification_days
  FROM profiles p
  LEFT JOIN milestone_notification_settings mns ON mns.admin_id = p.id
  WHERE p.role = 'admin'
  LIMIT 1;

  -- Check for upcoming milestones based on notification days setting
  FOR v_client IN (
    SELECT DISTINCT cc.user_id, p.full_name, p.email
    FROM content_calendar cc
    JOIN profiles p ON p.id = cc.user_id
    WHERE cc.milestone_type IS NOT NULL
      AND cc.date >= CURRENT_DATE
      AND cc.date <= CURRENT_DATE + (v_notification_days * INTERVAL '1 day')
  ) LOOP
    -- Check each milestone for this client
    FOR v_milestone IN (
      SELECT 
        cc.date as milestone_date,
        cc.milestone_type,
        cc.topic
      FROM content_calendar cc
      WHERE cc.user_id = v_client.user_id
        AND cc.milestone_type IS NOT NULL
        AND cc.date >= CURRENT_DATE
        AND cc.date <= CURRENT_DATE + (v_notification_days * INTERVAL '1 day')
        AND NOT EXISTS (
          SELECT 1 FROM milestone_notifications mn
          WHERE mn.client_id = cc.user_id
            AND mn.milestone_date = cc.date
            AND mn.milestone_type = cc.milestone_type
            AND mn.notification_sent = true
        )
    ) LOOP
      -- Insert notification record
      INSERT INTO milestone_notifications (
        client_id,
        milestone_date,
        milestone_type,
        notification_sent
      ) VALUES (
        v_client.user_id,
        v_milestone.milestone_date,
        v_milestone.milestone_type,
        true
      );

      -- Send email using pg_notify
      PERFORM pg_notify(
        'milestone_notification',
        json_build_object(
          'admin_email', v_admin_email,
          'client_name', COALESCE(v_client.full_name, v_client.email),
          'client_email', v_client.email,
          'milestone_date', v_milestone.milestone_date,
          'milestone_type', v_milestone.milestone_type,
          'milestone_topic', v_milestone.topic
        )::text
      );
    END LOOP;
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Insert default notification settings for existing admin
INSERT INTO milestone_notification_settings (
  admin_id,
  enabled,
  notification_days_before
)
SELECT 
  id,
  true,
  7
FROM profiles 
WHERE role = 'admin'
ON CONFLICT DO NOTHING;