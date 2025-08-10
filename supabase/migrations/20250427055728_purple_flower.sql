/*
  # Add skill badges and certification verification

  1. New Tables
    - `skill_badges`
      - `id` (uuid, primary key)
      - `name` (text)
      - `description` (text)
      - `category` (text)
      - `level` (text)
      - `requirements` (text[])
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `user_badges`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `badge_id` (uuid, references skill_badges)
      - `earned_at` (timestamptz)
      - `proof_url` (text)

  2. Changes to profiles table
    - Add verified_certifications to store certification verification status
    
  3. Security
    - Enable RLS on new tables
    - Add appropriate policies
*/

-- Create skill_badges table
CREATE TABLE IF NOT EXISTS skill_badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  level text NOT NULL CHECK (level IN ('beginner', 'intermediate', 'advanced', 'expert')),
  requirements text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create user_badges table
CREATE TABLE IF NOT EXISTS user_badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  badge_id uuid REFERENCES skill_badges NOT NULL,
  earned_at timestamptz DEFAULT now(),
  proof_url text,
  UNIQUE(user_id, badge_id)
);

-- Add verified_certifications to profiles
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS verified_certifications jsonb[] DEFAULT '{}';

-- Enable RLS
ALTER TABLE skill_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

-- Policies for skill_badges
CREATE POLICY "Anyone can view skill badges"
  ON skill_badges
  FOR SELECT
  TO public
  USING (true);

-- Policies for user_badges
CREATE POLICY "Users can view own badges"
  ON user_badges
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can earn badges"
  ON user_badges
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Add updated_at triggers
CREATE TRIGGER update_skill_badges_updated_at
  BEFORE UPDATE ON skill_badges
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();

-- Insert some initial skill badges
INSERT INTO skill_badges (name, description, category, level, requirements) VALUES
('Frontend Master', 'Demonstrated expertise in frontend development', 'Development', 'advanced', 
  ARRAY['Create responsive layouts', 'Implement modern JavaScript features', 'Build React components']),
('Data Wizard', 'Proficiency in data analysis and visualization', 'Data Science', 'intermediate',
  ARRAY['SQL queries', 'Data visualization', 'Statistical analysis']),
('Green Tech Pioneer', 'Knowledge of sustainable technology practices', 'Sustainability', 'intermediate',
  ARRAY['Renewable energy understanding', 'Carbon footprint analysis', 'Sustainable development']),
('UX Champion', 'Excellence in user experience design', 'Design', 'advanced',
  ARRAY['User research', 'Wireframing', 'Usability testing']),
('Cloud Architect', 'Mastery of cloud infrastructure', 'DevOps', 'expert',
  ARRAY['Cloud service management', 'Infrastructure as code', 'Security best practices']);