/*
  # Add calendar generation status table

  1. New Tables
    - `calendar_generation_status`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to profiles)
      - `status` (enum: pending, in_progress, completed, failed)
      - `started_at` (timestamp)
      - `completed_at` (timestamp, nullable)
      - `error_message` (text, nullable)
  2. Security
    - Enable RLS on `calendar_generation_status` table
    - Add policies for users to manage their own status
    - Add policies for admins to manage all statuses
*/

-- Create the ENUM type for status
CREATE TYPE public.calendar_generation_status_enum AS ENUM (
    'pending',
    'in_progress',
    'completed',
    'failed'
);

-- Create the calendar_generation_status table
CREATE TABLE public.calendar_generation_status (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    status public.calendar_generation_status_enum NOT NULL DEFAULT 'pending',
    started_at timestamp with time zone NOT NULL DEFAULT now(),
    completed_at timestamp with time zone,
    error_message text,
    UNIQUE (user_id) -- Ensure only one status record per user
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.calendar_generation_status ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Policy for users to view their own status
CREATE POLICY "Users can view their own calendar generation status"
ON public.calendar_generation_status FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Policy for users to insert their own status (on first generation)
CREATE POLICY "Users can insert their own calendar generation status"
ON public.calendar_generation_status FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- Policy for users to update their own status
CREATE POLICY "Users can update their own calendar generation status"
ON public.calendar_generation_status FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Policy for admins to manage all statuses
CREATE POLICY "Admins can manage all calendar generation statuses"
ON public.calendar_generation_status FOR ALL
TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Create an index on user_id for faster lookups
CREATE INDEX idx_calendar_generation_status_user_id ON public.calendar_generation_status (user_id);