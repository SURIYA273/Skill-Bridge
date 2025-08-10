import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin, Briefcase, Star, Shield, Filter } from 'lucide-react';

const mockJobs = [
  {
    id: 1,
    title: "Energy Data Analyst",
    company: "GreenTech Solutions",
    location: "Remote",
    salary: "$70,000 - $90,000",
    matchPercentage: 95,
    tags: ["Python", "Data Analysis", "Green Tech"],
    description: "Looking for an analyst to help optimize renewable energy systems...",
    isVerified: true,
    postedDate: "2 days ago",
  },
  {
    id: 2,
    title: "Sustainability Consultant",
    company: "EcoAdvise",
    location: "New York",
    salary: "$80,000 - $100,000",
    matchPercentage: 88,
    tags: ["Consulting", "Environmental Science", "Project Management"],
    description: "Help companies implement sustainable practices...",
    isVerified: true,
    postedDate: "1 day ago",
  },
  // Add more mock jobs
];

function PersonalizedJobs() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    location: "all",
    experience: "all",
    salary: "all",
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h1 className="text-4xl font-bold text-white mb-4">Jobs Recommended For You</h1>
        <p className="text-xl text-gray-400">Personalized matches based on your skills and interests</p>
      </motion.div>

      {/* Search and Filters */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search recommended jobs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:border-indigo-500 text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select
            value={filters.location}
            onChange={(e) => setFilters({ ...filters, location: e.target.value })}
            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="all">All Locations</option>
            <option value="remote">Remote</option>
            <option value="onsite">On-site</option>
            <option value="hybrid">Hybrid</option>
          </select>

          <select
            value={filters.experience}
            onChange={(e) => setFilters({ ...filters, experience: e.target.value })}
            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="all">All Experience Levels</option>
            <option value="entry">Entry Level</option>
            <option value="mid">Mid Level</option>
            <option value="senior">Senior Level</option>
          </select>

          <select
            value={filters.salary}
            onChange={(e) => setFilters({ ...filters, salary: e.target.value })}
            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="all">All Salary Ranges</option>
            <option value="0-50k">$0 - $50k</option>
            <option value="50k-100k">$50k - $100k</option>
            <option value="100k+">$100k+</option>
          </select>
        </div>
      </div>

      {/* Jobs List */}
      <div className="space-y-6">
        {mockJobs.map((job) => (
          <motion.div
            key={job.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-800 rounded-lg p-6"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">{job.title}</h2>
                <div className="flex items-center text-gray-400 mb-2">
                  <Briefcase className="h-4 w-4 mr-2" />
                  <span className="mr-4">{job.company}</span>
                  <MapPin className="h-4 w-4 mr-2" />
                  <span>{job.location}</span>
                </div>
              </div>
              <div className="flex items-center">
                {job.isVerified && (
                  <div className="flex items-center bg-green-500/10 text-green-500 px-3 py-1 rounded-full mr-4">
                    <Shield className="h-4 w-4 mr-1" />
                    <span className="text-sm">Verified</span>
                  </div>
                )}
                <div className="bg-blue-500/10 text-blue-500 px-3 py-1 rounded-full">
                  <span className="text-sm">{job.matchPercentage}% Match</span>
                </div>
              </div>
            </div>

            <p className="text-gray-400 mb-4">{job.description}</p>

            <div className="flex flex-wrap gap-2 mb-4">
              {job.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-gray-700 text-gray-300 rounded-full text-sm"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="flex justify-between items-center">
              <div className="text-gray-400">
                <span className="text-lg font-semibold text-white">{job.salary}</span>
                <span className="mx-2">•</span>
                <span>{job.postedDate}</span>
              </div>
              <button className="bg-gradient-to-r from-green-600 to-blue-600 text-white px-6 py-2 rounded-lg hover:from-green-700 hover:to-blue-700 transition-all duration-300">
                Apply Now
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default PersonalizedJobs;