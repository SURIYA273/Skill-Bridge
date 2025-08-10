import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Building2, Users, Eye, BookmarkPlus, Send, Edit2, Trash2, CheckCircle, AlertCircle, Plus } from 'lucide-react';
import { useSession, useSupabaseClient } from '@supabase/auth-helpers-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import type { Job } from '../types/database';

function EmployerDashboard() {
  const session = useSession();
  const navigate = useNavigate();
  const supabase = useSupabaseClient();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [jobMetrics, setJobMetrics] = useState<Record<string, { views: number; applications: number; saves: number }>>({});

  useEffect(() => {
    if (!session) {
      navigate('/login');
      return;
    }

    fetchJobs();
    subscribeToApplications();
  }, [session]);

  const fetchJobs = async () => {
    if (!session) return;

    try {
      const { data: jobs, error } = await supabase
        .from('jobs')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setJobs(jobs || []);

      // Fetch metrics for each job
      const metrics: Record<string, { views: number; applications: number; saves: number }> = {};
      for (const job of jobs) {
        const { data: applications } = await supabase
          .from('applications')
          .select('status')
          .eq('job_id', job.id);

        metrics[job.id] = {
          views: Math.floor(Math.random() * 1000), // Replace with actual view tracking
          applications: applications?.length || 0,
          saves: applications?.filter(a => a.status === 'saved').length || 0
        };
      }
      setJobMetrics(metrics);
    } catch (error: any) {
      console.error('Error fetching jobs:', error);
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const subscribeToApplications = () => {
    const subscription = supabase
      .channel('applications')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'applications' },
        (payload) => {
          const newApplication = payload.new;
          if (jobs.some(job => job.id === newApplication.job_id)) {
            toast.success('New application received!');
            fetchJobs(); // Refresh job metrics
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  };

  const handleDeleteJob = async (jobId: string) => {
    try {
      const { error } = await supabase
        .from('jobs')
        .delete()
        .eq('id', jobId);

      if (error) throw error;

      setJobs(jobs.filter(job => job.id !== jobId));
      toast.success('Job deleted successfully');
    } catch (error: any) {
      console.error('Error deleting job:', error);
      toast.error(error.message);
    }
  };

  const handleEditJob = async (job: Job) => {
    setSelectedJob(job);
    setShowEditModal(true);
  };

  const handleUpdateJob = async (updatedJob: Partial<Job>) => {
    if (!selectedJob) return;

    try {
      const { error } = await supabase
        .from('jobs')
        .update(updatedJob)
        .eq('id', selectedJob.id);

      if (error) throw error;

      setJobs(jobs.map(job => 
        job.id === selectedJob.id ? { ...job, ...updatedJob } : job
      ));
      toast.success('Job updated successfully');
      setShowEditModal(false);
      setSelectedJob(null);
    } catch (error: any) {
      console.error('Error updating job:', error);
      toast.error(error.message);
    }
  };

  if (!session) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white">Employer Dashboard</h1>
        <button
          onClick={() => navigate('/post-job')}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-all duration-300 flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Post New Job
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800 rounded-lg p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400">Total Jobs</p>
              <h3 className="text-2xl font-bold text-white">{jobs.length}</h3>
            </div>
            <Building2 className="h-8 w-8 text-green-500" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gray-800 rounded-lg p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400">Total Applications</p>
              <h3 className="text-2xl font-bold text-white">
                {Object.values(jobMetrics).reduce((sum, metrics) => sum + metrics.applications, 0)}
              </h3>
            </div>
            <Users className="h-8 w-8 text-blue-500" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gray-800 rounded-lg p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400">Total Views</p>
              <h3 className="text-2xl font-bold text-white">
                {Object.values(jobMetrics).reduce((sum, metrics) => sum + metrics.views, 0)}
              </h3>
            </div>
            <Eye className="h-8 w-8 text-purple-500" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gray-800 rounded-lg p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400">Total Saves</p>
              <h3 className="text-2xl font-bold text-white">
                {Object.values(jobMetrics).reduce((sum, metrics) => sum + metrics.saves, 0)}
              </h3>
            </div>
            <BookmarkPlus className="h-8 w-8 text-yellow-500" />
          </div>
        </motion.div>
      </div>

      {/* Jobs List */}
      <div className="bg-gray-800 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-700">
          <h2 className="text-xl font-semibold text-white">Posted Jobs</h2>
        </div>
        <div className="divide-y divide-gray-700">
          {jobs.length === 0 ? (
            <div className="p-6 text-center text-gray-400">
              No jobs posted yet. Click "Post New Job" to get started.
            </div>
          ) : (
            jobs.map((job) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-6 hover:bg-gray-700 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center">
                      <h3 className="text-lg font-semibold text-white">{job.title}</h3>
                      {job.verified_employer && (
                        <span className="ml-2 bg-green-500/10 text-green-500 px-2 py-1 rounded-full text-xs">
                          Verified
                        </span>
                      )}
                    </div>
                    <p className="text-gray-400 mt-1">
                      {job.location} • {job.work_type} • Posted {new Date(job.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => handleEditJob(job)}
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      <Edit2 className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => handleDeleteJob(job.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mt-4">
                  <div className="bg-gray-700 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Views</span>
                      <Eye className="h-4 w-4 text-purple-500" />
                    </div>
                    <p className="text-xl font-semibold text-white mt-1">
                      {jobMetrics[job.id]?.views || 0}
                    </p>
                  </div>
                  <div className="bg-gray-700 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Saves</span>
                      <BookmarkPlus className="h-4 w-4 text-yellow-500" />
                    </div>
                    <p className="text-xl font-semibold text-white mt-1">
                      {jobMetrics[job.id]?.saves || 0}
                    </p>
                  </div>
                  <div className="bg-gray-700 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Applications</span>
                      <Send className="h-4 w-4 text-blue-500" />
                    </div>
                    <p className="text-xl font-semibold text-white mt-1">
                      {jobMetrics[job.id]?.applications || 0}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Edit Job Modal */}
      {showEditModal && selectedJob && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gray-800 rounded-lg p-6 max-w-2xl w-full"
          >
            <h2 className="text-xl font-semibold text-white mb-4">Edit Job</h2>
            <div className="space-y-4">
              <input
                type="text"
                defaultValue={selectedJob.title}
                onChange={(e) => setSelectedJob({ ...selectedJob, title: e.target.value })}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-green-500"
              />
              <textarea
                defaultValue={selectedJob.description}
                onChange={(e) => setSelectedJob({ ...selectedJob, description: e.target.value })}
                rows={4}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-green-500"
              />
              <div className="flex justify-end space-x-4">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleUpdateJob(selectedJob)}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-all duration-300"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

export default EmployerDashboard;