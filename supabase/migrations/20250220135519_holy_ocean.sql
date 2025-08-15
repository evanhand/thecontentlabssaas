-- Create a test milestone entry for today + 5 days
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

-- Manually trigger the milestone check
SELECT check_upcoming_milestones();

-- Create a test notification directly (for testing purposes)
INSERT INTO milestone_notifications (
  client_id,
  milestone_date,
  milestone_type,
  notification_sent
)
SELECT
  id,
  CURRENT_DATE + INTERVAL '5 days',
  'month_1_start',
  true
FROM profiles
WHERE role = 'client'
LIMIT 1;

-- Verify notifications (for debugging)
SELECT 
  mn.milestone_date,
  mn.milestone_type,
  mn.notification_sent,
  p.full_name as client_name,
  p.email as client_email
FROM milestone_notifications mn
JOIN profiles p ON p.id = mn.client_id
WHERE mn.milestone_date >= CURRENT_DATE
ORDER BY mn.created_at DESC
LIMIT 1;