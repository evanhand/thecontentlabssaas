/*
  # Chat Messages Table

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
    - Add policy for users to view their own messages
    - Add policy for users to insert their own messages
*/

-- Create chat messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  sender text NOT NULL CHECK (sender IN ('user', 'bot')),
  content text NOT NULL,
  created_at timestamptz DEFAULT now(),
  session_id text
);

-- Enable Row Level Security
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own messages"
  ON chat_messages FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own messages"
  ON chat_messages FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_chat_messages_user_id ON chat_messages(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON chat_messages(created_at);