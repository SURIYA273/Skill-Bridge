import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Clock, Star, Users, ChevronRight, Search } from 'lucide-react';
import { Link } from 'react-router-dom';

const mockTracks = [
  {
    id: 1,
    title: "Renewable Energy Consultant",
    description: "Master the skills needed to become a renewable energy consultant",
    progress: 35,
    courses: [
      {
        id: 1,
        title: "Solar Energy Fundamentals",
        platform: "GreenLearn",
        duration: "6 weeks",
        status: "completed",
      },
      {
        id: 2,
        title: "Energy Project Management",
        platform: "EcoSkill",
        duration: "8 weeks",
        status: "in-progress",
      },
      {
        id: 3,
        title: "Renewable Energy Consulting",
        platform: "GreenLearn",
        duration: "10 weeks",
        status: "upcoming",
      },
    ],
  },
  {
    id: 2,
    title: "Sustainable Fashion Designer",
    description: "Complete pathway to becoming a sustainable fashion designer",
    progress: 20,
    courses: [
      {
        id: 4,
        title: "Sustainable Materials",
        platform: "EcoSkill",
        duration: "4 weeks",
        status: "completed",
      },
      {
        id: 5,
        title: "Ethical Fashion Design",
        platform: "FashionEco",
        duration: "12 weeks",
        status: "upcoming",
      },
    ],
  },
];

function LearningTracks() {
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h1 className="text-4xl font-bold text-white mb-4">Your Learning Tracks</h1>
        <p className="text-xl text-gray-400">Personalized learning paths to achieve your career goals</p>
      </motion.div>

      <div className="mb-8">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search learning tracks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:border-indigo-500 text-white"
            />
          </div>
          <button className="bg-gradient-to-r from-green-600 to-blue-600 text-white px-6 py-2 rounded-lg hover:from-green-700 hover:to-blue-700 transition-all duration-300">
            Explore Tracks
          </button>
        </div>
      </div>

      <div className="space-y-8">
        {mockTracks.map((track) => (
          <motion.div
            key={track.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-800 rounded-lg overflow-hidden"
          >
            <div className="p-6">
              <h2 className="text-2xl font-bold text-white mb-2">{track.title}</h2>
              <p className="text-gray-400 mb-4">{track.description}</p>

              <div className="mb-6">
                <div className="flex justify-between text-sm text-gray-400 mb-2">
                  <span>Progress</span>
                  <span>{track.progress}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full"
                    style={{ width: `${track.progress}%` }}
                  />
                </div>
              </div>

              <div className="space-y-4">
                {track.courses.map((course, index) => (
                  <div
                    key={course.id}
                    className="flex items-center justify-between bg-gray-700 rounded-lg p-4"
                  >
                    <div className="flex items-center">
                      <div className="h-8 w-8 bg-gray-600 rounded-full flex items-center justify-center mr-4">
                        {index + 1}
                      </div>
                      <div>
                        <h3 className="text-white font-semibold">{course.title}</h3>
                        <p className="text-sm text-gray-400">
                          {course.platform} • {course.duration}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <span
                        className={`px-3 py-1 rounded-full text-sm mr-4 ${
                          course.status === 'completed'
                            ? 'bg-green-500/10 text-green-500'
                            : course.status === 'in-progress'
                            ? 'bg-blue-500/10 text-blue-500'
                            : 'bg-gray-500/10 text-gray-400'
                        }`}
                      >
                        {course.status.charAt(0).toUpperCase() + course.status.slice(1)}
                      </span>
                      <Link
                        to={`/course/${course.id}`}
                        className="text-white hover:text-gray-300 transition-colors"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default LearningTracks;