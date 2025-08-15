-- Drop existing milestone type constraint
ALTER TABLE content_calendar
DROP CONSTRAINT IF EXISTS content_calendar_milestone_type_check;

-- Add new milestone type constraint
ALTER TABLE content_calendar
ADD CONSTRAINT content_calendar_milestone_type_check
  CHECK (milestone_type IS NULL OR milestone_type IN (
    'month1start',
    'month2start',
    'month3start',
    'final_day'
  ));

-- Update any existing data to use new format
UPDATE content_calendar
SET milestone_type = CASE
  WHEN milestone_type = 'month_1_start' THEN 'month1start'
  WHEN milestone_type = 'month_2_start' THEN 'month2start'
  WHEN milestone_type = 'month_3_start' THEN 'month3start'
  ELSE milestone_type
END
WHERE milestone_type IS NOT NULL;