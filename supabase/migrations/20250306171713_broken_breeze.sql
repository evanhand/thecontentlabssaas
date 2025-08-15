/*
  # Remove specific email account

  1. Changes
    - Remove user account and all associated data for Info@ascenderproduction.com
    - Cascade deletion through foreign key relationships
    - Clean up any orphaned records

  2. Security
    - Requires admin privileges to execute
    - Maintains referential integrity through proper cascading
*/

DO $$
DECLARE
  v_user_id uuid;
BEGIN
  -- Get the user ID for the email
  SELECT id INTO v_user_id
  FROM auth.users
  WHERE email = 'Info@ascenderproduction.com';

  -- Only proceed if we found the user
  IF v_user_id IS NOT NULL THEN
    -- Delete from auth.users (this will cascade to profiles due to foreign key)
    DELETE FROM auth.users
    WHERE id = v_user_id;

    -- Clean up any potentially orphaned records
    DELETE FROM content_calendar WHERE user_id = v_user_id;
    DELETE FROM content_ideas WHERE user_id = v_user_id;
    DELETE FROM onboarding_responses WHERE user_id = v_user_id;
    DELETE FROM social_media_stats WHERE client_id = v_user_id;
    DELETE FROM client_health_scores WHERE client_id = v_user_id;
    DELETE FROM team_member_access WHERE team_member_id = v_user_id OR client_id = v_user_id;
    DELETE FROM editor_assignments WHERE editor_id = v_user_id OR client_id = v_user_id;
    DELETE FROM messages WHERE sender_id = v_user_id OR recipient_id = v_user_id;
    DELETE FROM user_comments WHERE user_id = v_user_id OR admin_id = v_user_id;
    DELETE FROM calendar_comments WHERE user_id = v_user_id;
  END IF;
END $$;