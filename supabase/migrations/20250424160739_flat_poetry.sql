/*
  # Jobs System Schema

  1. New Tables
    - `jobs`
      - `id` (uuid, primary key)
      - `title` (text)
      - `company` (text)
      - `description` (text)
      - `location` (text)
      - `tags` (text[])
      - `min_salary` (integer)
      - `max_salary` (integer)
      - `verified_employer` (boolean)
      - `skills_required` (text[])
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
      - `user_id` (uuid, references auth.users)
      - `status` (text)

  2. Security
    - Enable RLS on jobs table
    - Add policies for:
      - Public read access
      - Authenticated users can create jobs
      - Job owners can update their jobs
      - Job owners can delete their jobs

  3. Functions
    - Add function to match jobs with user skills
*/

-- Create jobs table
CREATE TABLE IF NOT EXISTS jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  company text NOT NULL,
  description text NOT NULL,
  location text NOT NULL,
  tags text[] DEFAULT '{}',
  min_salary integer,
  max_salary integer,
  verified_employer boolean DEFAULT false,
  skills_required text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  user_id uuid REFERENCES auth.users NOT NULL,
  status text DEFAULT 'active' CHECK (status IN ('active', 'filled', 'expired', 'draft'))
);

-- Enable Row Level Security
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;

-- Create policies
-- Allow anyone to read active jobs
CREATE POLICY "Anyone can view active jobs"
  ON jobs
  FOR SELECT
  USING (status = 'active');

-- Allow authenticated users to create jobs
CREATE POLICY "Authenticated users can create jobs"
  ON jobs
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Allow users to update their own jobs
CREATE POLICY "Users can update own jobs"
  ON jobs
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Allow users to delete their own jobs
CREATE POLICY "Users can delete own jobs"
  ON jobs
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_jobs_updated_at
  BEFORE UPDATE
  ON jobs
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();

-- Create function to match jobs with user skills
CREATE OR REPLACE FUNCTION match_jobs_with_skills(user_skills text[])
RETURNS TABLE (
  id uuid,
  title text,
  company text,
  match_percentage float
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    j.id,
    j.title,
    j.company,
    (
      SELECT COUNT(*)::float * 100 / GREATEST(array_length(j.skills_required, 1), 1)
      FROM unnest(user_skills) skill
      WHERE skill = ANY(j.skills_required)
    ) as match_percentage
  FROM jobs j
  WHERE j.status = 'active'
  ORDER BY match_percentage DESC;
END;
$$ LANGUAGE plpgsql;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_jobs_skills ON jobs USING gin(skills_required);
CREATE INDEX IF NOT EXISTS idx_jobs_tags ON jobs USING gin(tags);