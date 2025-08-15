/*
  # Initial CRM Schema Setup

  1. New Tables
    - `profiles`
      - Extended user profile data
      - Linked to auth.users
    - `roles`
      - User role definitions
    - `content_calendar`
      - Content planning entries
    - `sops`
      - Standard Operating Procedures
    - `courses`
      - Course content and structure
    - `course_progress`
      - User progress tracking
    - `course_notes`
      - User notes for courses
    - `audit_logs`
      - System activity tracking

  2. Security
    - Enable RLS on all tables
    - Set up role-based access policies
*/

-- Create custom types
CREATE TYPE user_role AS ENUM ('admin', 'client', 'team_member');
CREATE TYPE content_status AS ENUM ('draft', 'review', 'approved', 'published');
CREATE TYPE course_content_type AS ENUM ('video', 'quiz', 'document');

-- Profiles table
CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'client',
  full_name text,
  company text,
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Content Calendar
CREATE TABLE content_calendar (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  date date NOT NULL,
  content_type text NOT NULL,
  topic text NOT NULL,
  hooks text[],
  talking_points text[],
  engagement_prompts text[],
  status content_status DEFAULT 'draft',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- SOPs
CREATE TABLE sops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  category text NOT NULL,
  tags text[],
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- SOP Comments
CREATE TABLE sop_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sop_id uuid REFERENCES sops(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id),
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Courses
CREATE TABLE courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  thumbnail_url text,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Course Modules
CREATE TABLE course_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid REFERENCES courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  sort_order integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Course Content
CREATE TABLE course_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id uuid REFERENCES course_modules(id) ON DELETE CASCADE,
  title text NOT NULL,
  content_type course_content_type NOT NULL,
  content_url text,
  content_data jsonb,
  sort_order integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Course Progress
CREATE TABLE course_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  content_id uuid REFERENCES course_content(id) ON DELETE CASCADE,
  completed_at timestamptz DEFAULT now(),
  UNIQUE(user_id, content_id)
);

-- Course Notes
CREATE TABLE course_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  content_id uuid REFERENCES course_content(id) ON DELETE CASCADE,
  notes text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Audit Logs
CREATE TABLE audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id),
  action text NOT NULL,
  table_name text NOT NULL,
  record_id uuid NOT NULL,
  changes jsonb,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_calendar ENABLE ROW LEVEL SECURITY;
ALTER TABLE sops ENABLE ROW LEVEL SECURITY;
ALTER TABLE sop_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Policies

-- Profiles: Viewable by all authenticated users, editable by self and admins
CREATE POLICY "Profiles viewable by authenticated users"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Profiles editable by self and admins"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id OR EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- Content Calendar: Full access for admins and team members, clients can only view their own
CREATE POLICY "Content calendar admin and team full access"
  ON content_calendar FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND role IN ('admin', 'team_member')
  ));

CREATE POLICY "Content calendar client view own"
  ON content_calendar FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- SOPs: Viewable by all authenticated users, editable by admins and team members
CREATE POLICY "SOPs viewable by all authenticated users"
  ON sops FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "SOPs editable by admins and team members"
  ON sops FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND role IN ('admin', 'team_member')
  ));

-- Courses: Similar to SOPs
CREATE POLICY "Courses viewable by all authenticated users"
  ON courses FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Courses editable by admins and team members"
  ON courses FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND role IN ('admin', 'team_member')
  ));

-- Create functions for audit logging
CREATE OR REPLACE FUNCTION log_audit_event()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit_logs (user_id, action, table_name, record_id, changes)
  VALUES (
    auth.uid(),
    TG_OP,
    TG_TABLE_NAME,
    CASE
      WHEN TG_OP = 'DELETE' THEN OLD.id
      ELSE NEW.id
    END,
    CASE
      WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD)
      WHEN TG_OP = 'UPDATE' THEN jsonb_build_object('old', to_jsonb(OLD), 'new', to_jsonb(NEW))
      ELSE to_jsonb(NEW)
    END
  );
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create audit triggers
CREATE TRIGGER audit_content_calendar
  AFTER INSERT OR UPDATE OR DELETE ON content_calendar
  FOR EACH ROW EXECUTE FUNCTION log_audit_event();

CREATE TRIGGER audit_sops
  AFTER INSERT OR UPDATE OR DELETE ON sops
  FOR EACH ROW EXECUTE FUNCTION log_audit_event();

CREATE TRIGGER audit_courses
  AFTER INSERT OR UPDATE OR DELETE ON courses
  FOR EACH ROW EXECUTE FUNCTION log_audit_event();