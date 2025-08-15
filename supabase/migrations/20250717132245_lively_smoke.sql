/*
  # Create chat messages table

  1. New Tables
    - `chat_messages`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `sender` (text, either 'user' or 'bot')
      - `content` (text)
      - `created_at` (timestamp)
      - `session_id` (text, optional)
  2. Security
    - Enable RLS on `chat_messages` table
    - Add policies for users to read/write their own messages
*/

CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  sender text NOT NULL CHECK (sender IN ('user', 'bot')),
  content text NOT NULL,
  created_at timestamptz DEFAULT now(),
  session_id text
);

-- Add RLS policies
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

-- Allow users to select their own messages
CREATE POLICY "Users can view their own messages" 
ON chat_messages FOR SELECT 
USING (user_id = auth.uid());

-- Allow users to insert their own messages
CREATE POLICY "Users can insert their own messages" 
ON chat_messages FOR INSERT 
WITH CHECK (user_id = auth.uid());

-- Create index for faster queries
CREATE INDEX idx_chat_messages_user_id ON chat_messages(user_id);
CREATE INDEX idx_chat_messages_created_at ON chat_messages(created_at);