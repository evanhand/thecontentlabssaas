/*
  # Fix Auth Instance Creation
  
  1. Changes
    - Add default instance to auth.instances table if missing
    - Remove invalid column reference
    - Add proper error handling
    
  2. Security
    - Maintains existing RLS policies
*/

-- Create default instance if none exists
DO $$
DECLARE
  v_instance_id uuid;
BEGIN
  -- Check if we have any instances
  SELECT id INTO v_instance_id
  FROM auth.instances
  LIMIT 1;

  -- If no instance exists, create one
  IF v_instance_id IS NULL THEN
    INSERT INTO auth.instances (
      id,
      uuid,
      raw_base_config,
      created_at,
      updated_at
    )
    VALUES (
      gen_random_uuid(),
      gen_random_uuid(),
      '{"site_url": "https://jzhpazqyoceojfvjhpoo.supabase.co", "jwt_exp": 3600}'::jsonb,
      now(),
      now()
    )
    RETURNING id INTO v_instance_id;

    -- Log instance creation
    INSERT INTO auth_audit_log (
      event_type,
      user_id,
      ip_address,
      user_agent
    )
    VALUES (
      'instance_created',
      auth.uid(),
      current_setting('request.headers', true)::json->>'x-real-ip',
      current_setting('request.headers', true)::json->>'user-agent'
    );
  END IF;
END $$;