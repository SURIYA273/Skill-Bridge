import React, { useEffect, useState } from 'react';
import { useSession, useSupabaseClient } from '@supabase/auth-helpers-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Briefcase, Award, GraduationCap, Edit2, Save, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Profile } from '../types/database';
import AvatarUpload from '../components/AvatarUpload';
import CommunitySection from '../components/CommunitySection';

const defaultProfile: Omit<Profile, 'id' | 'created_at' | 'updated_at'> = {
  user_id: '',
  full_name: '',
  bio: '',
  avatar_url: null,
  skills: [],
  certifications: [],
  experience: [],
  education: []
};

function Profile() {
  const session = useSession();
  const navigate = useNavigate();
  const supabase = useSupabaseClient();
  
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [newSkill, setNewSkill] = useState('');
  const [newCertification, setNewCertification] = useState('');
  const [showAddExperience, setShowAddExperience] = useState(false);
  const [showAddEducation, setShowAddEducation] = useState(false);
  const [newExperience, setNewExperience] = useState({
    title: '',
    company: '',
    start_date: '',
    end_date: '',
    description: ''
  });
  const [newEducation, setNewEducation] = useState({
    degree: '',
    institution: '',
    year: ''
  });

  useEffect(() => {
    if (!session) {
      navigate('/login');
      return;
    }

    const fetchProfile = async () => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select()
          .eq('user_id', session.user.id)
          .single();

        if (error && error.code !== 'PGRST116') throw error;

        if (!data) {
          const newProfile = {
            ...defaultProfile,
            user_id: session.user.id
          };

          const { data: createdProfile, error: createError } = await supabase
            .from('profiles')
            .insert([newProfile])
            .select()
            .single();

          if (createError) throw createError;
          
          setProfile(createdProfile);
          setIsEditing(true);
          toast.success('Welcome! Please complete your profile.');
        } else {
          setProfile(data);
        }
      } catch (error: any) {
        console.error('Profile error:', error);
        toast.error(error.message || 'Error loading profile');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [session, navigate, supabase]);

  const handleUpdateProfile = async () => {
    if (!profile || !session) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: profile.full_name,
          bio: profile.bio,
          avatar_url: profile.avatar_url,
          skills: profile.skills,
          certifications: profile.certifications,
          experience: profile.experience,
          education: profile.education
        })
        .eq('user_id', session.user.id);

      if (error) throw error;
      
      toast.success('Profile updated successfully');
      setIsEditing(false);
    } catch (error: any) {
      console.error('Update error:', error);
      toast.error(error.message || 'Error updating profile');
    }
  };

  const handleAddSkill = () => {
    if (!newSkill.trim() || !profile) return;
    setProfile({
      ...profile,
      skills: [...profile.skills, newSkill.trim()]
    });
    setNewSkill('');
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    if (!profile) return;
    setProfile({
      ...profile,
      skills: profile.skills.filter(skill => skill !== skillToRemove)
    });
  };

  const handleAddCertification = () => {
    if (!newCertification.trim() || !profile) return;
    setProfile({
      ...profile,
      certifications: [...profile.certifications, newCertification.trim()]
    });
    setNewCertification('');
  };

  const handleRemoveCertification = (certToRemove: string) => {
    if (!profile) return;
    setProfile({
      ...profile,
      certifications: profile.certifications.filter(cert => cert !== certToRemove)
    });
  };

  const handleAddExperience = () => {
    if (!profile) return;
    setProfile({
      ...profile,
      experience: [...profile.experience, newExperience]
    });
    setNewExperience({
      title: '',
      company: '',
      start_date: '',
      end_date: '',
      description: ''
    });
    setShowAddExperience(false);
  };

  const handleAddEducation = () => {
    if (!profile) return;
    setProfile({
      ...profile,
      education: [...profile.education, newEducation]
    });
    setNewEducation({
      degree: '',
      institution: '',
      year: ''
    });
    setShowAddEducation(false);
  };

  const handleAvatarUpdate = (url: string) => {
    if (!profile) return;
    setProfile({
      ...profile,
      avatar_url: url
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-white">Error loading profile</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-800 rounded-lg p-8"
      >
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">Profile</h1>
          <button
            onClick={() => isEditing ? handleUpdateProfile() : setIsEditing(true)}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            {isEditing ? (
              <>
                <Save className="h-5 w-5 mr-2" />
                Save Changes
              </>
            ) : (
              <>
                <Edit2 className="h-5 w-5 mr-2" />
                Edit Profile
              </>
            )}
          </button>
        </div>

        <div className="space-y-8">
          {/* Avatar Upload */}
          {isEditing && session && (
            <div>
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
                <User className="h-5 w-5 mr-2" />
                Profile Picture
              </h2>
              <AvatarUpload
                currentAvatarUrl={profile.avatar_url}
                onUploadComplete={handleAvatarUpdate}
                userId={session.user.id}
              />
            </div>
          )}

          {/* Basic Info */}
          <div>
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
              <User className="h-5 w-5 mr-2" />
              Basic Information
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={profile.full_name || ''}
                  onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                  disabled={!isEditing}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-green-500 disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Bio
                </label>
                <textarea
                  value={profile.bio || ''}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  disabled={!isEditing}
                  rows={4}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-green-500 disabled:opacity-50"
                />
              </div>
            </div>
          </div>

          {/* Skills */}
          <div>
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
              <Briefcase className="h-5 w-5 mr-2" />
              Skills
            </h2>
            <div className="space-y-4">
              {isEditing && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
                    placeholder="Add a new skill"
                    className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-green-500"
                  />
                  <button
                    onClick={handleAddSkill}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill, index) => (
                  <div
                    key={index}
                    className="flex items-center bg-gray-700 px-3 py-1 rounded-full"
                  >
                    <span className="text-white">{skill}</span>
                    {isEditing && (
                      <button
                        onClick={() => handleRemoveSkill(skill)}
                        className="ml-2 text-gray-400 hover:text-red-500"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Certifications */}
          <div>
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
              <Award className="h-5 w-5 mr-2" />
              Certifications
            </h2>
            <div className="space-y-4">
              {isEditing && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCertification}
                    onChange={(e) => setNewCertification(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddCertification()}
                    placeholder="Add a new certification"
                    className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-green-500"
                  />
                  <button
                    onClick={handleAddCertification}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                </div>
              )}
              <div className="space-y-2">
                {profile.certifications.map((cert, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-gray-700 px-4 py-2 rounded-lg"
                  >
                    <span className="text-white">{cert}</span>
                    {isEditing && (
                      <button
                        onClick={() => handleRemoveCertification(cert)}
                        className="text-gray-400 hover:text-red-500"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Experience */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-white flex items-center">
                <Briefcase className="h-5 w-5 mr-2" />
                Experience
              </h2>
              {isEditing && (
                <button
                  onClick={() => setShowAddExperience(true)}
                  className="text-green-500 hover:text-green-400 flex items-center"
                >
                  <Plus className="h-5 w-5 mr-1" />
                  Add Experience
                </button>
              )}
            </div>
            <div className="space-y-4">
              {showAddExperience && (
                <div className="bg-gray-700 p-4 rounded-lg space-y-4">
                  <input
                    type="text"
                    placeholder="Job Title"
                    value={newExperience.title}
                    onChange={(e) => setNewExperience({ ...newExperience, title: e.target.value })}
                    className="w-full bg-gray-600 border border-gray-500 rounded px-3 py-2 text-white"
                  />
                  <input
                    type="text"
                    placeholder="Company"
                    value={newExperience.company}
                    onChange={(e) => setNewExperience({ ...newExperience, company: e.target.value })}
                    className="w-full bg-gray-600 border border-gray-500 rounded px-3 py-2 text-white"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="date"
                      placeholder="Start Date"
                      value={newExperience.start_date}
                      onChange={(e) => setNewExperience({ ...newExperience, start_date: e.target.value })}
                      className="w-full bg-gray-600 border border-gray-500 rounded px-3 py-2 text-white"
                    />
                    <input
                      type="date"
                      placeholder="End Date"
                      value={newExperience.end_date}
                      onChange={(e) => setNewExperience({ ...newExperience, end_date: e.target.value })}
                      className="w-full bg-gray-600 border border-gray-500 rounded px-3 py-2 text-white"
                    />
                  </div>
                  <textarea
                    placeholder="Description"
                    value={newExperience.description}
                    onChange={(e) => setNewExperience({ ...newExperience, description: e.target.value })}
                    className="w-full bg-gray-600 border border-gray-500 rounded px-3 py-2 text-white"
                    rows={3}
                  />
                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => setShowAddExperience(false)}
                      className="px-4 py-2 text-gray-300 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleAddExperience}
                      className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                    >
                      Add Experience
                    </button>
                  </div>
                </div>
              )}
              {profile.experience.map((exp, index) => (
                <div key={index} className="bg-gray-700 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold text-white">{exp.title}</h3>
                  <p className="text-gray-300">{exp.company}</p>
                  <p className="text-gray-400">
                    {exp.start_date} - {exp.end_date || 'Present'}
                  </p>
                  <p className="text-gray-300 mt-2">{exp.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Education */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-white flex items-center">
                <GraduationCap className="h-5 w-5 mr-2" />
                Education
              </h2>
              {isEditing && (
                <button
                  onClick={() => setShowAddEducation(true)}
                  className="text-green-500 hover:text-green-400 flex items-center"
                >
                  <Plus className="h-5 w-5 mr-1" />
                  Add Education
                </button>
              )}
            </div>
            <div className="space-y-4">
              {showAddEducation && (
                <div className="bg-gray-700 p-4 rounded-lg space-y-4">
                  <input
                    type="text"
                    placeholder="Degree"
                    value={newEducation.degree}
                    onChange={(e) => setNewEducation({ ...newEducation, degree: e.target.value })}
                    className="w-full bg-gray-600 border border-gray-500 rounded px-3 py-2 text-white"
                  />
                  <input
                    type="text"
                    placeholder="Institution"
                    value={newEducation.institution}
                    onChange={(e) => setNewEducation({ ...newEducation, institution: e.target.value })}
                    className="w-full bg-gray-600 border border-gray-500 rounded px-3 py-2 text-white"
                  />
                  <input
                    type="text"
                    placeholder="Year"
                    value={newEducation.year}
                    onChange={(e) => setNewEducation({ ...newEducation, year: e.target.value })}
                    className="w-full bg-gray-600 border border-gray-500 rounded px-3 py-2 text-white"
                  />
                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => setShowAddEducation(false)}
                      className="px-4 py-2 text-gray-300 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleAddEducation}
                      className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                    >
                      Add Education
                    </button>
                  </div>
                </div>
              )}
              {profile.education.map((edu, index) => (
                <div key={index} className="bg-gray-700 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold text-white">{edu.degree}</h3>
                  <p className="text-gray-300">{edu.institution}</p>
                  <p className="text-gray-400">{edu.year}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Add Communities Section */}
          {session && (
            <CommunitySection
              userId={session.user.id}
              isEditing={isEditing}
            />
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default Profile