/*
  # Fix strategy_month format

  1. New Functions
    - `format_strategy_month` - Formats strategy_month to ensure consistent YYYY-MM format
  
  2. Updates
    - Updates existing content_strategy records to ensure strategy_month is in YYYY-MM format
    - Adds a trigger to ensure new records use the correct format
*/

-- Create a function to format strategy_month
CREATE OR REPLACE FUNCTION format_strategy_month(month_value text)
RETURNS text AS $$
BEGIN
  -- If the value is already in YYYY-MM format, return it
  IF month_value ~ '^[0-9]{4}-[0-9]{2}$' THEN
    RETURN month_value;
  END IF;
  
  -- If it's null, return the current month
  IF month_value IS NULL THEN
    RETURN to_char(CURRENT_DATE, 'YYYY-MM');
  END IF;
  
  -- Try to parse it as a date and format it
  BEGIN
    RETURN to_char(to_date(month_value, 'YYYY-MM-DD'), 'YYYY-MM');
  EXCEPTION WHEN OTHERS THEN
    -- If parsing fails, return the current month
    RETURN to_char(CURRENT_DATE, 'YYYY-MM');
  END;
END;
$$ LANGUAGE plpgsql;

-- Update existing records to ensure strategy_month is in YYYY-MM format
UPDATE content_strategy
SET strategy_month = format_strategy_month(strategy_month)
WHERE strategy_month IS NOT NULL;

-- Create a trigger to ensure new records use the correct format
CREATE OR REPLACE FUNCTION ensure_strategy_month_format()
RETURNS TRIGGER AS $$
BEGIN
  NEW.strategy_month = format_strategy_month(NEW.strategy_month);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER ensure_strategy_month_format_trigger
BEFORE INSERT OR UPDATE ON content_strategy
FOR EACH ROW
EXECUTE FUNCTION ensure_strategy_month_format();