-- Add milestone_type column to content_calendar
ALTER TABLE content_calendar
ADD COLUMN milestone_type text CHECK (
  milestone_type IN ('month_1_start', 'month_2_start', 'month_3_start', 'final_day')
);

-- Create index for milestone queries
CREATE INDEX idx_content_calendar_milestone_date
ON content_calendar(date, milestone_type)
WHERE milestone_type IS NOT NULL;