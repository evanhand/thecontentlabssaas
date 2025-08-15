/*
  # Add full_name to All Relevant Tables
  
  1. Changes
    - Add full_name column to content_ideas, user_comments, messages, course_notes, and roadmap_items tables
    - Backfill existing data with user names from profiles
    - Create triggers to automatically set full_name when inserting/updating records
    
  2. Security
    - Maintain existing RLS policies
    - Ensure proper data synchronization
*/

-- Add full_name column to content_ideas table
ALTER TABLE content_ideas
ADD COLUMN IF NOT EXISTS full_name text;

-- Add full_name column to user_comments table
ALTER TABLE user_comments
ADD COLUMN IF NOT EXISTS full_name text;

-- Add full_name column to messages table
ALTER TABLE messages
ADD COLUMN IF NOT EXISTS full_name text;

-- Add full_name column to course_notes table
ALTER TABLE course_notes
ADD COLUMN IF NOT EXISTS full_name text;

-- Add full_name column to roadmap_items table
ALTER TABLE roadmap_items
ADD COLUMN IF NOT EXISTS full_name text;

-- Backfill content_ideas with user names from profiles
UPDATE content_ideas ci
SET full_name = p.full_name
FROM profiles p
WHERE ci.user_id = p.id
AND ci.full_name IS NULL;

-- Backfill user_comments with user names from profiles
UPDATE user_comments uc
SET full_name = p.full_name
FROM profiles p
WHERE uc.user_id = p.id
AND uc.full_name IS NULL;

-- Backfill messages with sender names from profiles
UPDATE messages m
SET full_name = p.full_name
FROM profiles p
WHERE m.sender_id = p.id
AND m.full_name IS NULL;

-- Backfill course_notes with user names from profiles
UPDATE course_notes cn
SET full_name = p.full_name
FROM profiles p
WHERE cn.user_id = p.id
AND cn.full_name IS NULL;

-- Backfill roadmap_items with user names from profiles
UPDATE roadmap_items ri
SET full_name = p.full_name
FROM profiles p
WHERE ri.user_id = p.id
AND ri.full_name IS NULL;

-- Create trigger function for content_ideas
CREATE OR REPLACE FUNCTION set_content_ideas_full_name()
RETURNS TRIGGER AS $$
BEGIN
  -- Only set full_name if it's NULL
  IF NEW.full_name IS NULL THEN
    SELECT full_name INTO NEW.full_name
    FROM profiles
    WHERE id = NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger function for user_comments
CREATE OR REPLACE FUNCTION set_user_comments_full_name()
RETURNS TRIGGER AS $$
BEGIN
  -- Only set full_name if it's NULL
  IF NEW.full_name IS NULL THEN
    SELECT full_name INTO NEW.full_name
    FROM profiles
    WHERE id = NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger function for messages
CREATE OR REPLACE FUNCTION set_messages_full_name()
RETURNS TRIGGER AS $$
BEGIN
  -- Only set full_name if it's NULL
  IF NEW.full_name IS NULL THEN
    SELECT full_name INTO NEW.full_name
    FROM profiles
    WHERE id = NEW.sender_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger function for course_notes
CREATE OR REPLACE FUNCTION set_course_notes_full_name()
RETURNS TRIGGER AS $$
BEGIN
  -- Only set full_name if it's NULL
  IF NEW.full_name IS NULL THEN
    SELECT full_name INTO NEW.full_name
    FROM profiles
    WHERE id = NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger function for roadmap_items
CREATE OR REPLACE FUNCTION set_roadmap_items_full_name()
RETURNS TRIGGER AS $$
BEGIN
  -- Only set full_name if it's NULL
  IF NEW.full_name IS NULL THEN
    SELECT full_name INTO NEW.full_name
    FROM profiles
    WHERE id = NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for each table
CREATE TRIGGER set_content_ideas_full_name_trigger
  BEFORE INSERT OR UPDATE ON content_ideas
  FOR EACH ROW
  EXECUTE FUNCTION set_content_ideas_full_name();

CREATE TRIGGER set_user_comments_full_name_trigger
  BEFORE INSERT OR UPDATE ON user_comments
  FOR EACH ROW
  EXECUTE FUNCTION set_user_comments_full_name();

CREATE TRIGGER set_messages_full_name_trigger
  BEFORE INSERT OR UPDATE ON messages
  FOR EACH ROW
  EXECUTE FUNCTION set_messages_full_name();

CREATE TRIGGER set_course_notes_full_name_trigger
  BEFORE INSERT OR UPDATE ON course_notes
  FOR EACH ROW
  EXECUTE FUNCTION set_course_notes_full_name();

CREATE TRIGGER set_roadmap_items_full_name_trigger
  BEFORE INSERT OR UPDATE ON roadmap_items
  FOR EACH ROW
  EXECUTE FUNCTION set_roadmap_items_full_name();

-- Create a function to update full_name when a profile's name changes
CREATE OR REPLACE FUNCTION update_full_name_on_profile_change()
RETURNS TRIGGER AS $$
BEGIN
  -- Only proceed if full_name has changed
  IF OLD.full_name IS DISTINCT FROM NEW.full_name THEN
    -- Update content_calendar
    UPDATE content_calendar
    SET full_name = NEW.full_name
    WHERE user_id = NEW.id;
    
    -- Update content_ideas
    UPDATE content_ideas
    SET full_name = NEW.full_name
    WHERE user_id = NEW.id;
    
    -- Update user_comments
    UPDATE user_comments
    SET full_name = NEW.full_name
    WHERE user_id = NEW.id;
    
    -- Update messages
    UPDATE messages
    SET full_name = NEW.full_name
    WHERE sender_id = NEW.id;
    
    -- Update course_notes
    UPDATE course_notes
    SET full_name = NEW.full_name
    WHERE user_id = NEW.id;
    
    -- Update roadmap_items
    UPDATE roadmap_items
    SET full_name = NEW.full_name
    WHERE user_id = NEW.id;
    
    -- Update onboarding_responses
    UPDATE onboarding_responses
    SET full_name = NEW.full_name
    WHERE user_id = NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger on profiles table to propagate name changes
CREATE TRIGGER update_full_name_on_profile_change_trigger
  AFTER UPDATE ON profiles
  FOR EACH ROW
  WHEN (OLD.full_name IS DISTINCT FROM NEW.full_name)
  EXECUTE FUNCTION update_full_name_on_profile_change();