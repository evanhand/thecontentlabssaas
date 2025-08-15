-- Add milestone_type column to content_calendar
ALTER TABLE content_calendar
ADD COLUMN milestone_type text CHECK (
  milestone_type IN ('month_1_start', 'month_2_start', 'month_3_start', 'final_day')
);