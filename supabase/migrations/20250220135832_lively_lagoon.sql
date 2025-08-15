-- Drop any existing milestone-related objects
DROP TABLE IF EXISTS milestone_notifications CASCADE;
DROP FUNCTION IF EXISTS check_upcoming_milestones() CASCADE;

-- Create notifications table for milestone alerts
CREATE TABLE milestone_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  milestone_date date NOT NULL,
  milestone_type text NOT NULL CHECK (milestone_type IN ('month_1_start', 'month_2_start', 'month_3_start', 'final_day')),
  notification_sent boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE milestone_notifications ENABLE ROW LEVEL SECURITY;

-- Create policy for admin access
CREATE POLICY "Allow admin access to milestone notifications"
  ON milestone_notifications
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create function to check for upcoming milestones
CREATE OR REPLACE FUNCTION check_upcoming_milestones()
RETURNS void AS $$
DECLARE
  v_admin_email text;
  v_client record;
  v_milestone record;
BEGIN
  -- Get admin email
  SELECT email INTO v_admin_email
  FROM profiles
  WHERE role = 'admin'
  LIMIT 1;

  -- Check for upcoming milestones in the next 7 days
  FOR v_client IN (
    SELECT DISTINCT cc.user_id, p.full_name, p.email
    FROM content_calendar cc
    JOIN profiles p ON p.id = cc.user_id
    WHERE cc.milestone_type IS NOT NULL
      AND cc.date >= CURRENT_DATE
      AND cc.date <= CURRENT_DATE + INTERVAL '7 days'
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
        AND cc.date <= CURRENT_DATE + INTERVAL '7 days'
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

      -- Send notification using pg_notify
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

-- Create a test milestone entry
INSERT INTO content_calendar (
  user_id,
  date,
  content_type,
  topic,
  milestone_type,
  hooks,
  talking_points,
  engagement_prompts,
  status
)
SELECT
  id,
  CURRENT_DATE + INTERVAL '5 days',
  'Milestone Content',
  'Month 1 Review',
  'month_1_start',
  ARRAY['Test Hook 1', 'Test Hook 2'],
  ARRAY['Test Point 1', 'Test Point 2'],
  ARRAY['Test Prompt 1', 'Test Prompt 2'],
  'draft'
FROM profiles
WHERE role = 'client'
LIMIT 1;