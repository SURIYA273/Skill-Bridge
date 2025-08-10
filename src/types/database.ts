export interface Job {
  id: string;
  title: string;
  company: string;
  description: string;
  location: string;
  tags: string[];
  min_salary: number | null;
  max_salary: number | null;
  verified_employer: boolean;
  skills_required: string[];
  created_at: string;
  updated_at: string;
  user_id: string;
  status: 'active' | 'filled' | 'expired' | 'draft';
  category: string;
  experience_level: string;
  work_type: string;
  featured: boolean;
}

export interface JobMetrics {
  views: number;
  saves: number;
  applications: number;
}

export interface WageStandard {
  id: string;
  role: string;
  industry: string;
  location: string;
  experience_level: string;
  min_wage: number;
  max_wage: number;
}

export interface EmployerVerification {
  id: string;
  user_id: string;
  company_name: string;
  registration_number: string;
  certifications: string[];
  status: 'pending' | 'approved' | 'rejected';
  submitted_at: string;
  verified_at: string | null;
}

export interface SkillBadge {
  id: string;
  name: string;
  description: string;
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  requirements: string[];
  created_at: string;
  updated_at: string;
}

export interface UserBadge {
  id: string;
  user_id: string;
  badge_id: string;
  earned_at: string;
  proof_url: string | null;
  badge?: SkillBadge;
}

export interface VerifiedCertification {
  name: string;
  issuer: string;
  date_earned: string;
  verification_url: string;
  status: 'pending' | 'verified' | 'expired';
}

export interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  bio: string;
  avatar_url: string | null;
  skills: string[];
  certifications: string[];
  verified_certifications: VerifiedCertification[];
  experience: Array<{
    title: string;
    company: string;
    start_date: string;
    end_date: string | null;
    description: string;
  }>;
  education: Array<{
    degree: string;
    institution: string;
    year: string;
  }>;
  created_at: string;
  updated_at: string;
  career_interests: string[];
  recommended_path: string | null;
}

export interface Community {
  id: string;
  name: string;
  description: string;
  tags: string[];
  color: string;
  icon: string;
  is_private: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
  member_count?: number;
}

export interface CommunityMember {
  id: string;
  community_id: string;
  user_id: string;
  role: 'member' | 'mentor' | 'admin';
  joined_at: string;
  last_seen_at: string;
  profile?: Profile;
}

export interface CommunityMessage {
  id: string;
  community_id: string;
  user_id: string;
  content: string;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
  profile?: Profile;
}