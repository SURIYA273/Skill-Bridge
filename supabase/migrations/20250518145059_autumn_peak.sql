/*
  # Add wage standards and employer verification tables

  1. New Tables
    - `wage_standards`
      - `id` (uuid, primary key)
      - `role` (text)
      - `industry` (text)
      - `location` (text)
      - `experience_level` (text)
      - `min_wage` (numeric)
      - `max_wage` (numeric)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `employer_verifications`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `company_name` (text)
      - `registration_number` (text)
      - `certifications` (text[])
      - `status` (text)
      - `submitted_at` (timestamptz)
      - `verified_at` (timestamptz)

  2. Security
    - Enable RLS on both tables
    - Add policies for:
      - Public read access to wage standards
      - Authenticated users can submit verification requests
      - Only admins can update verification status
*/

-- Create wage_standards table
CREATE TABLE IF NOT EXISTS wage_standards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role text NOT NULL,
  industry text NOT NULL,
  location text NOT NULL,
  experience_level text NOT NULL,
  min_wage numeric NOT NULL,
  max_wage numeric NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create employer_verifications table
CREATE TABLE IF NOT EXISTS employer_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  company_name text NOT NULL,
  registration_number text NOT NULL,
  certifications text[] DEFAULT '{}',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  submitted_at timestamptz DEFAULT now(),
  verified_at timestamptz,
  UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE wage_standards ENABLE ROW LEVEL SECURITY;
ALTER TABLE employer_verifications ENABLE ROW LEVEL SECURITY;

-- Policies for wage_standards
CREATE POLICY "Anyone can view wage standards"
  ON wage_standards
  FOR SELECT
  TO public
  USING (true);

-- Policies for employer_verifications
CREATE POLICY "Users can view own verification"
  ON employer_verifications
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can submit verification"
  ON employer_verifications
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Add updated_at triggers
CREATE TRIGGER update_wage_standards_updated_at
  BEFORE UPDATE ON wage_standards
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();

-- Add function to calculate wage range
CREATE OR REPLACE FUNCTION calculate_wage_range(
  p_role text,
  p_industry text,
  p_location text,
  p_experience_level text
) RETURNS TABLE (
  min_wage numeric,
  max_wage numeric,
  market_average numeric
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ws.min_wage,
    ws.max_wage,
    (ws.min_wage + ws.max_wage) / 2 as market_average
  FROM wage_standards ws
  WHERE 
    ws.role = p_role
    AND ws.industry = p_industry
    AND ws.location = p_location
    AND ws.experience_level = p_experience_level;
END;
$$ LANGUAGE plpgsql;