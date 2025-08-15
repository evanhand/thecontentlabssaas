-- Create extension for making HTTP requests if it doesn't exist
CREATE EXTENSION IF NOT EXISTS http WITH SCHEMA extensions;

-- Create a trigger function to handle milestone notifications
CREATE OR REPLACE FUNCTION handle_milestone_notification()
RETURNS TRIGGER AS $$
BEGIN
  -- Call the Edge Function when a notification is created
  PERFORM
    http.post(
      url := 'https://jzhpazqyoceojfvjhpoo.functions.supabase.co/milestone-notification',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || current_setting('app.settings.service_role_key', true)
      ),
      body := jsonb_build_object(
        'admin_email', (SELECT email FROM profiles WHERE role = 'admin' LIMIT 1),
        'client_name', (SELECT full_name FROM profiles WHERE id = NEW.client_id),
        'client_email', (SELECT email FROM profiles WHERE id = NEW.client_id),
        'milestone_date', NEW.milestone_date,
        'milestone_type', NEW.milestone_type,
        'milestone_topic', (
          SELECT topic 
          FROM content_calendar 
          WHERE user_id = NEW.client_id 
          AND date = NEW.milestone_date 
          AND milestone_type = NEW.milestone_type
        )
      )::text
    );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger on milestone_notifications table
DROP TRIGGER IF EXISTS trigger_milestone_notification ON milestone_notifications;
CREATE TRIGGER trigger_milestone_notification
  AFTER INSERT ON milestone_notifications
  FOR EACH ROW
  WHEN (NEW.notification_sent = true)
  EXECUTE FUNCTION handle_milestone_notification();