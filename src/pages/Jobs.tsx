import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin, Briefcase, Filter, Shield, DollarSign, Clock, Building2, BookmarkPlus } from 'lucide-react';
import { useSession, useSupabaseClient } from '@supabase/auth-helpers-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';
import type { Job } from '../types/database';
import CommunitiesSidebar from '../components/CommunitiesSidebar';

const categories = [
  "All",
  "Green Energy",
  "Sustainable Fashion",
  "Conservation",
  "Eco-Tourism",
  "Waste Management",
  "Clean Technology",
  "Environmental Consulting",
];

const locations = [
  "All",
  "Remote",
  "New York",
  "California",
  "Texas",
  "Washington",
  "Global",
];

const experienceLevels = [
  "All",
  "Entry Level",
  "Mid Level",
  "Senior Level",
  "Expert Level",
];

const workTypes = [
  "All",
  "Remote",
  "Hybrid",
  "On-site",
];

function Jobs() {
  const session = useSession();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLocation, setSelectedLocation] = useState("All");
  const [selectedExperience, setSelectedExperience] = useState("All");
  const [selectedWorkType, setSelectedWorkType] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [showFilters, setShowFilters] = useState(false);

  const fetchJobs = async () => {
    try {
      let query = supabase
        .from('jobs')
        .select('*')
        .eq('status', 'active');

      if (selectedCategory !== "All") {
        query = query.eq('category', selectedCategory);
      }
      if (selectedLocation !== "All") {
        query = query.ilike('location', `%${selectedLocation}%`);
      }
      if (selectedExperience !== "All") {
        query = query.eq('experience_level', selectedExperience);
      }
      if (selectedWorkType !== "All") {
        query = query.eq('work_type', selectedWorkType);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      setJobs(data || []);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      toast.error('Failed to load jobs');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();

    const subscription = supabase
      .channel('public:jobs')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'jobs' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setJobs(prev => [payload.new as Job, ...prev]);
            toast.success('New job posted!');
          } else if (payload.eventType === 'DELETE') {
            setJobs(prev => prev.filter(job => job.id !== payload.old.id));
          } else if (payload.eventType === 'UPDATE') {
            setJobs(prev => prev.map(job => 
              job.id === payload.new.id ? payload.new as Job : job
            ));
          }
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [selectedCategory, selectedLocation, selectedExperience, selectedWorkType]);

  const filteredAndSortedJobs = jobs
    .filter(job => {
      const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          job.company.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'salary':
          return ((b.max_salary || 0) - (a.max_salary || 0));
        default:
          return 0;
      }
    });

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Search and Filters */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search jobs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:border-indigo-500 text-white"
            />
          </div>
          <div className="flex gap-4">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="newest">Newest First</option>
              <option value="salary">Highest Salary</option>
            </select>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="md:hidden flex items-center justify-center px-4 py-2 bg-gray-800 rounded-lg text-white hover:bg-gray-700"
            >
              <Filter className="h-5 w-5 mr-2" />
              Filters
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className={`grid grid-cols-1 md:grid-cols-4 gap-4 ${showFilters ? 'block' : 'hidden md:grid'}`}>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500"
          >
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500"
          >
            {locations.map(location => (
              <option key={location} value={location}>{location}</option>
            ))}
          </select>

          <select
            value={selectedExperience}
            onChange={(e) => setSelectedExperience(e.target.value)}
            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500"
          >
            {experienceLevels.map(level => (
              <option key={level} value={level}>{level}</option>
            ))}
          </select>

          <select
            value={selectedWorkType}
            onChange={(e) => setSelectedWorkType(e.target.value)}
            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500"
          >
            {workTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Active Filters */}
          <div className="flex flex-wrap gap-2 mb-6">
            {selectedCategory !== "All" && (
              <div className="bg-gray-700 text-white px-3 py-1 rounded-full text-sm flex items-center">
                {selectedCategory}
                <button
                  onClick={() => setSelectedCategory("All")}
                  className="ml-2 text-gray-400 hover:text-white"
                >
                  ×
                </button>
              </div>
            )}
            {selectedLocation !== "All" && (
              <div className="bg-gray-700 text-white px-3 py-1 rounded-full text-sm flex items-center">
                {selectedLocation}
                <button
                  onClick={() => setSelectedLocation("All")}
                  className="ml-2 text-gray-400 hover:text-white"
                >
                  ×
                </button>
              </div>
            )}
            {selectedExperience !== "All" && (
              <div className="bg-gray-700 text-white px-3 py-1 rounded-full text-sm flex items-center">
                {selectedExperience}
                <button
                  onClick={() => setSelectedExperience("All")}
                  className="ml-2 text-gray-400 hover:text-white"
                >
                  ×
                </button>
              </div>
            )}
            {selectedWorkType !== "All" && (
              <div className="bg-gray-700 text-white px-3 py-1 rounded-full text-sm flex items-center">
                {selectedWorkType}
                <button
                  onClick={() => setSelectedWorkType("All")}
                  className="ml-2 text-gray-400 hover:text-white"
                >
                  ×
                </button>
              </div>
            )}
          </div>

          {/* Jobs List */}
          {filteredAndSortedJobs.length === 0 ? (
            <div className="text-center py-12 bg-gray-800 rounded-lg">
              <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No jobs found</h3>
              <p className="text-gray-400">
                Try adjusting your filters or search terms
              </p>
            </div>
          ) : (
            filteredAndSortedJobs.map((job, index) => (
              <JobCard key={job.id} job={job} index={index} isAuthenticated={!!session} />
            ))
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          <CommunitiesSidebar />
        </div>
      </div>
    </div>
  );
}

function JobCard({ job, index, isAuthenticated }: { job: Job; index: number; isAuthenticated: boolean }) {
  const navigate = useNavigate();
  const supabase = useSupabaseClient();
  const [isApplying, setIsApplying] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      checkApplicationStatus();
    }
  }, [isAuthenticated, job.id]);

  const checkApplicationStatus = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('applications')
        .select('status')
        .eq('job_id', job.id)
        .eq('user_id', user.id);

      if (error) throw error;

      if (data && data.length > 0) {
        setApplicationStatus(data[0].status);
        setHasSaved(true);
      } else {
        setApplicationStatus(null);
        setHasSaved(false);
      }
    } catch (error) {
      console.error('Error checking application status:', error);
    }
  };

  const handleApply = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to apply for jobs');
      navigate('/login');
      return;
    }

    setIsApplying(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data: existingApplication } = await supabase
        .from('applications')
        .select('id, status')
        .eq('job_id', job.id)
        .eq('user_id', user.id)
        .single();

      if (existingApplication) {
        if (existingApplication.status !== 'applied') {
          const { error: updateError } = await supabase
            .from('applications')
            .update({ status: 'applied' })
            .eq('id', existingApplication.id);

          if (updateError) throw updateError;
          toast.success('Application updated successfully!');
        } else {
          toast.info('You have already applied for this job');
        }
      } else {
        const { error: insertError } = await supabase
          .from('applications')
          .insert([{
            user_id: user.id,
            job_id: job.id,
            status: 'applied'
          }]);

        if (insertError) throw insertError;
        toast.success('Application submitted successfully!');
      }

      setApplicationStatus('applied');
      setHasSaved(true);
    } catch (error: any) {
      console.error('Error applying:', error);
      toast.error(error.message || 'Failed to submit application');
    } finally {
      setIsApplying(false);
    }
  };

  const handleSave = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to save jobs');
      navigate('/login');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data: existingApplication } = await supabase
        .from('applications')
        .select('id, status')
        .eq('job_id', job.id)
        .eq('user_id', user.id)
        .single();

      if (existingApplication) {
        if (existingApplication.status !== 'saved') {
          const { error: updateError } = await supabase
            .from('applications')
            .update({ status: 'saved' })
            .eq('id', existingApplication.id);

          if (updateError) throw updateError;
          toast.success('Job saved successfully!');
        } else {
          toast.info('You have already saved this job');
        }
      } else {
        const { error: insertError } = await supabase
          .from('applications')
          .insert([{
            user_id: user.id,
            job_id: job.id,
            status: 'saved'
          }]);

        if (insertError) throw insertError;
        toast.success('Job saved successfully!');
      }

      setApplicationStatus('saved');
      setHasSaved(true);
    } catch (error: any) {
      console.error('Error saving:', error);
      toast.error(error.message || 'Failed to save job');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-gray-800 rounded-lg p-6 hover:bg-gray-700 transition-all duration-300"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-semibold text-white mb-2">{job.title}</h3>
          <div className="flex items-center text-gray-400 mb-2">
            <Building2 className="h-4 w-4 mr-2" />
            <span className="mr-4">{job.company}</span>
            <MapPin className="h-4 w-4 mr-2" />
            <span>{job.location}</span>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {job.verified_employer && (
            <div className="flex items-center bg-green-500/10 text-green-500 px-3 py-1 rounded-full">
              <Shield className="h-4 w-4 mr-1" />
              <span className="text-sm">Verified</span>
            </div>
          )}
        </div>
      </div>

      <p className="text-gray-300 mb-4">{job.description}</p>

      <div className="flex flex-wrap gap-2 mb-4">
        {job.skills_required?.map((skill, i) => (
          <span
            key={i}
            className="px-3 py-1 bg-gray-700 text-gray-300 rounded-full text-sm"
          >
            {skill}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-4 text-sm text-gray-400">
          {(job.min_salary || job.max_salary) && (
            <div className="flex items-center">
              <DollarSign className="h-4 w-4 mr-1" />
              {job.min_salary && job.max_salary
                ? `$${job.min_salary.toLocaleString()} - $${job.max_salary.toLocaleString()}`
                : job.min_salary
                ? `From $${job.min_salary.toLocaleString()}`
                : `Up to $${job.max_salary?.toLocaleString()}`}
            </div>
          )}
          <div className="flex items-center">
            <Clock className="h-4 w-4 mr-1" />
            {formatDate(job.created_at)}
          </div>
        </div>

        <div className="flex space-x-4">
          {applicationStatus !== 'saved' && applicationStatus !== 'applied' && (
            <button
              onClick={handleSave}
              className="flex items-center px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-all duration-300"
            >
              <BookmarkPlus className="h-5 w-5 mr-2" />
              Save
            </button>
          )}
          <button
            onClick={handleApply}
            disabled={isApplying || applicationStatus === 'applied'}
            className={`bg-gradient-to-r ${
              applicationStatus === 'applied'
                ? 'from-green-600 to-green-700 cursor-not-allowed'
                : 'from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700'
            } text-white px-6 py-2 rounded-lg transition-all duration-300`}
          >
            {isApplying ? 'Applying...' : applicationStatus === 'applied' ? 'Applied' : 'Apply Now'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default Jobs;