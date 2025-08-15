-- Drop triggers first
DROP TRIGGER IF EXISTS update_health_score_on_performance_change ON content_calendar CASCADE;

-- Drop functions
DROP FUNCTION IF EXISTS update_content_performance CASCADE;
DROP FUNCTION IF EXISTS trigger_health_score_update CASCADE;

-- Drop performance columns
ALTER TABLE content_calendar
DROP COLUMN IF EXISTS instagram_performance CASCADE,
DROP COLUMN IF EXISTS tiktok_performance CASCADE;