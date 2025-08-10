/*
  # Fix sample jobs data insertion
  
  1. Changes
    - Add function to get or create a system user for sample data
    - Update job insertions to use the system user ID
    - Maintain existing column checks and indexes
*/

-- First ensure all required columns exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'jobs' AND column_name = 'category'
  ) THEN
    ALTER TABLE jobs ADD COLUMN category text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'jobs' AND column_name = 'experience_level'
  ) THEN
    ALTER TABLE jobs ADD COLUMN experience_level text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'jobs' AND column_name = 'work_type'
  ) THEN
    ALTER TABLE jobs ADD COLUMN work_type text;
  END IF;
END $$;

-- Function to get or create system user
CREATE OR REPLACE FUNCTION get_system_user_id() 
RETURNS uuid 
LANGUAGE plpgsql
AS $$
DECLARE
  system_user_id uuid;
BEGIN
  -- Try to get existing system user
  SELECT id INTO system_user_id
  FROM auth.users
  WHERE email = 'system@skillbridge.example.com'
  LIMIT 1;
  
  -- If no system user exists, create one
  IF system_user_id IS NULL THEN
    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      created_at,
      updated_at
    )
    VALUES (
      '00000000-0000-0000-0000-000000000000',
      gen_random_uuid(),
      'authenticated',
      'authenticated',
      'system@skillbridge.example.com',
      crypt('system-password-never-used', gen_salt('bf')),
      now(),
      now(),
      now()
    )
    RETURNING id INTO system_user_id;
  END IF;
  
  RETURN system_user_id;
END;
$$;

-- Insert sample jobs using system user
DO $$
DECLARE
  system_user_id uuid;
BEGIN
  system_user_id := get_system_user_id();

  INSERT INTO jobs (
    title,
    company,
    description,
    location,
    min_salary,
    max_salary,
    verified_employer,
    skills_required,
    status,
    category,
    experience_level,
    work_type,
    user_id
  ) VALUES 
  (
    'Senior Solar Energy Engineer',
    'GreenTech Solutions',
    'Lead the design and implementation of solar energy systems for commercial and residential projects. Work with cutting-edge renewable energy technologies.',
    'California',
    120000,
    180000,
    true,
    ARRAY['Solar PV Systems', 'Electrical Engineering', 'Project Management', 'AutoCAD'],
    'active',
    'Green Energy',
    'Senior Level',
    'On-site',
    system_user_id
  ),
  (
    'Sustainable Fashion Designer',
    'EcoStyle Innovations',
    'Create eco-friendly fashion designs using sustainable materials. Work with our team to develop innovative, environmentally conscious clothing lines.',
    'New York',
    75000,
    95000,
    true,
    ARRAY['Sustainable Materials', 'Fashion Design', 'Adobe Creative Suite', 'Textile Knowledge'],
    'active',
    'Sustainable Fashion',
    'Mid Level',
    'Hybrid',
    system_user_id
  ),
  (
    'Environmental Data Analyst',
    'EcoMetrics',
    'Analyze environmental data to help organizations reduce their carbon footprint. Use advanced analytics tools to create sustainability reports.',
    'Remote',
    85000,
    110000,
    true,
    ARRAY['Data Analysis', 'Python', 'R', 'Sustainability Metrics'],
    'active',
    'Environmental Consulting',
    'Mid Level',
    'Remote',
    system_user_id
  ),
  (
    'Waste Management Specialist',
    'CleanEarth Solutions',
    'Develop and implement waste reduction strategies for corporate clients. Focus on circular economy principles and zero-waste initiatives.',
    'Texas',
    65000,
    85000,
    false,
    ARRAY['Waste Management', 'Environmental Regulations', 'Project Coordination'],
    'active',
    'Waste Management',
    'Entry Level',
    'On-site',
    system_user_id
  ),
  (
    'Conservation Project Manager',
    'WildLife First',
    'Lead conservation projects to protect endangered species and their habitats. Work with local communities and government agencies.',
    'Washington',
    90000,
    120000,
    true,
    ARRAY['Conservation Biology', 'Project Management', 'GIS', 'Stakeholder Management'],
    'active',
    'Conservation',
    'Senior Level',
    'Hybrid',
    system_user_id
  );
END $$;

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_jobs_category ON jobs (category);
CREATE INDEX IF NOT EXISTS idx_jobs_location ON jobs (location);
CREATE INDEX IF NOT EXISTS idx_jobs_experience_level ON jobs (experience_level);
CREATE INDEX IF NOT EXISTS idx_jobs_work_type ON jobs (work_type);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs (status);