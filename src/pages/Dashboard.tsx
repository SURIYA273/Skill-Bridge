import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, BookOpen, Star, Clock, Building2, MapPin, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useSupabaseClient, useSession } from '@supabase/auth-helpers-react';
import toast from 'react-hot-toast';
import type { Job } from '../types/database';

interface Application {
  id: string;
  status: string;
  created_at: string;
  job: Job;
}

function Dashboard() {
  const session = useSession();
  const navigate = useNavigate();
  const supabase = useSupabaseClient();
  const [applications, setApplications] = useState<Application[]>([]);
  const [savedJobs, setSavedJobs] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (!session) {
      navigate('/login');
      return;
    }
    fetchApplications();
  }, [session, navigate]);

  const fetchApplications = async () => {
    try {
      const { data, error } = await supabase
        .from('applications')
        .select(`
          id,
          status,
          created_at,
          job:jobs (
            id,
            title,
            company,
            location,
            description,
            min_salary,
            max_salary,
            work_type,
            experience_level
          )
        `)
        .eq('user_id', session?.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const activeApplications = data?.filter(app => app.status !== 'saved') || [];
      const saved = data?.filter(app => app.status === 'saved') || [];

      setApplications(activeApplications);
      setSavedJobs(saved);
    } catch (error: any) {
      console.error('Error fetching applications:', error);
      toast.error('Failed to load your applications');
    } finally {
      setIsLoading(false);
    }
  };

  const updateApplicationStatus = async (applicationId: string, newStatus: string) => {
    if (isUpdating) return;
    
    setIsUpdating(true);
    try {
      const { error } = await supabase
        .from('applications')
        .update({ status: newStatus })
        .eq('id', applicationId);

      if (error) throw error;

      toast.success('Application status updated');
      await fetchApplications();
    } catch (error: any) {
      console.error('Error updating application:', error);
      toast.error('Failed to update application status');
    } finally {
      setIsUpdating(false);
    }
  };

  const formatSalary = (min?: number | null, max?: number | null) => {
    if (!min && !max) return 'Salary not specified';
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`;
    if (min) return `From $${min.toLocaleString()}`;
    if (max) return `Up to $${max.toLocaleString()}`;
    return 'Salary not specified';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'applied':
        return 'bg-blue-500/10 text-blue-500';
      case 'interviewing':
        return 'bg-yellow-500/10 text-yellow-500';
      case 'accepted':
        return 'bg-green-500/10 text-green-500';
      case 'rejected':
        return 'bg-red-500/10 text-red-500';
      default:
        return 'bg-gray-500/10 text-gray-500';
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Active Applications */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-800 rounded-lg p-6"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Active Applications</h2>
              <Link
                to="/jobs"
                className="text-blue-500 hover:text-blue-400 transition-colors"
              >
                Browse Jobs
              </Link>
            </div>

            <div className="space-y-4">
              {applications.length === 0 ? (
                <div className="text-center py-8">
                  <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-400">No active applications</p>
                  <Link
                    to="/jobs"
                    className="text-blue-500 hover:text-blue-400 transition-colors inline-block mt-2"
                  >
                    Start applying to jobs
                  </Link>
                </div>
              ) : (
                applications.map((application) => (
                  <div
                    key={application.id}
                    className="bg-gray-700 rounded-lg p-4 hover:bg-gray-600 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-semibold text-white">{application.job.title}</h3>
                        <div className="flex items-center text-gray-400 mt-1">
                          <Building2 className="h-4 w-4 mr-2" />
                          <span className="mr-4">{application.job.company}</span>
                          <MapPin className="h-4 w-4 mr-2" />
                          <span>{application.job.location}</span>
                        </div>
                        <div className="mt-2 text-sm text-gray-400">
                          {formatSalary(application.job.min_salary, application.job.max_salary)}
                          <span className="mx-2">•</span>
                          {application.job.work_type}
                          {application.job.experience_level && (
                            <>
                              <span className="mx-2">•</span>
                              {application.job.experience_level}
                            </>
                          )}
                        </div>
                      </div>
                      <select
                        value={application.status}
                        onChange={(e) => updateApplicationStatus(application.id, e.target.value)}
                        disabled={isUpdating}
                        className={`${getStatusColor(application.status)} rounded-full px-4 py-2 bg-opacity-10 border-0 focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-blue-500`}
                      >
                        <option value="applied">Applied</option>
                        <option value="interviewing">Interviewing</option>
                        <option value="accepted">Accepted</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>

          {/* Saved Jobs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gray-800 rounded-lg p-6"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Saved Jobs</h2>
            </div>

            <div className="space-y-4">
              {savedJobs.length === 0 ? (
                <div className="text-center py-8">
                  <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-400">No saved jobs</p>
                  <Link
                    to="/jobs"
                    className="text-blue-500 hover:text-blue-400 transition-colors inline-block mt-2"
                  >
                    Browse jobs to save
                  </Link>
                </div>
              ) : (
                savedJobs.map((saved) => (
                  <div
                    key={saved.id}
                    className="bg-gray-700 rounded-lg p-4 hover:bg-gray-600 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-semibold text-white">{saved.job.title}</h3>
                        <div className="flex items-center text-gray-400 mt-1">
                          <Building2 className="h-4 w-4 mr-2" />
                          <span className="mr-4">{saved.job.company}</span>
                          <MapPin className="h-4 w-4 mr-2" />
                          <span>{saved.job.location}</span>
                        </div>
                        <div className="mt-2 text-sm text-gray-400">
                          {formatSalary(saved.job.min_salary, saved.job.max_salary)}
                          <span className="mx-2">•</span>
                          {saved.job.work_type}
                          {saved.job.experience_level && (
                            <>
                              <span className="mx-2">•</span>
                              {saved.job.experience_level}
                            </>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => updateApplicationStatus(saved.id, 'applied')}
                        disabled={isUpdating}
                        className="bg-gradient-to-r from-green-600 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-green-700 hover:to-blue-700 transition-all duration-300 disabled:opacity-50"
                      >
                        Apply Now
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-8">
          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gray-800 rounded-lg p-6"
          >
            <h2 className="text-xl font-bold text-white mb-4">Quick Stats</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Briefcase className="h-5 w-5 text-blue-500 mr-3" />
                  <span className="text-gray-400">Applications</span>
                </div>
                <span className="text-white font-semibold">{applications.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <BookOpen className="h-5 w-5 text-green-500 mr-3" />
                  <span className="text-gray-400">Saved Jobs</span>
                </div>
                <span className="text-white font-semibold">{savedJobs.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Star className="h-5 w-5 text-yellow-500 mr-3" />
                  <span className="text-gray-400">Interviews</span>
                </div>
                <span className="text-white font-semibold">
                  {applications.filter(app => app.status === 'interviewing').length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Clock className="h-5 w-5 text-purple-500 mr-3" />
                  <span className="text-gray-400">Accepted</span>
                </div>
                <span className="text-white font-semibold">
                  {applications.filter(app => app.status === 'accepted').length}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Upcoming Interviews */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-gray-800 rounded-lg p-6"
          >
            <h2 className="text-xl font-bold text-white mb-4">Upcoming Interviews</h2>
            <div className="space-y-4">
              {applications
                .filter(app => app.status === 'interviewing')
                .map(interview => (
                  <div key={interview.id} className="bg-gray-700 rounded-lg p-3 hover:bg-gray-600 transition-colors">
                    <h3 className="text-white font-semibold">{interview.job.title}</h3>
                    <p className="text-sm text-gray-400">{interview.job.company}</p>
                    <div className="flex items-center text-sm text-gray-400 mt-2">
                      <MapPin className="h-4 w-4 mr-1" />
                      <span>{interview.job.location}</span>
                    </div>
                  </div>
                ))}
              {applications.filter(app => app.status === 'interviewing').length === 0 && (
                <div className="text-center py-4">
                  <AlertCircle className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-400">No upcoming interviews</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;