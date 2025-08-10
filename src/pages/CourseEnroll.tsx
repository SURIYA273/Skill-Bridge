import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Clock, Users, Star, CheckCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const coursesData = {
  1: {
    id: 1,
    title: "Solar Energy Fundamentals",
    platform: "GreenLearn",
    instructor: "Dr. Sarah Green",
    duration: "6 weeks",
    level: "Beginner",
    rating: 4.8,
    students: 1200,
    price: "Free",
    category: "Green Energy",
    image: "https://images.pexels.com/photos/356036/pexels-photo-356036.jpeg",
    description: "Learn the fundamentals of solar energy systems, installation, and maintenance. This course covers everything from basic principles to advanced techniques.",
    syllabus: [
      "Introduction to Solar Energy",
      "Solar Panel Types and Technologies",
      "Installation Techniques",
      "Maintenance and Troubleshooting",
      "Solar Energy Economics",
      "Future of Solar Technology"
    ],
    requirements: [
      "Basic understanding of electricity",
      "High school level mathematics",
      "Commitment to learn"
    ]
  },
  2: {
    id: 2,
    title: "Sustainable Fashion Design",
    platform: "EcoSkill",
    instructor: "Emma Watson",
    duration: "8 weeks",
    level: "Intermediate",
    rating: 4.9,
    students: 800,
    price: "$49",
    category: "Fashion",
    image: "https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg",
    description: "Master sustainable fashion design principles and create eco-friendly clothing collections. Learn about sustainable materials and ethical production.",
    syllabus: [
      "Sustainable Materials",
      "Ethical Production Methods",
      "Design Principles",
      "Pattern Making",
      "Sustainable Business Practices",
      "Portfolio Development"
    ],
    requirements: [
      "Basic design knowledge",
      "Familiarity with textiles",
      "Passion for sustainability"
    ]
  }
};

function CourseEnroll() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [enrolling, setEnrolling] = useState(false);
  
  const course = coursesData[Number(id)];

  if (!course) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
        <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white mb-4">Course Not Found</h2>
        <p className="text-gray-400 mb-8">The course you're looking for doesn't exist.</p>
        <button
          onClick={() => navigate('/courses')}
          className="bg-gradient-to-r from-green-600 to-blue-600 text-white px-6 py-3 rounded-lg hover:from-green-700 hover:to-blue-700 transition-all duration-300"
        >
          Browse Courses
        </button>
      </div>
    );
  }

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      // In a real app, this would handle payment and enrollment
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API call
      toast.success('Successfully enrolled in the course!');
      navigate('/courses');
    } catch (error) {
      toast.error('Failed to enroll. Please try again.');
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
      >
        <div className="lg:col-span-2">
          <div className="bg-gray-800 rounded-lg overflow-hidden">
            <img
              src={course.image}
              alt={course.title}
              className="w-full h-64 object-cover"
            />
            <div className="p-8">
              <h1 className="text-3xl font-bold text-white mb-4">{course.title}</h1>
              <p className="text-gray-400 mb-6">{course.description}</p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="flex items-center">
                  <Clock className="h-5 w-5 text-green-500 mr-2" />
                  <span className="text-gray-300">{course.duration}</span>
                </div>
                <div className="flex items-center">
                  <Users className="h-5 w-5 text-green-500 mr-2" />
                  <span className="text-gray-300">{course.students} students</span>
                </div>
                <div className="flex items-center">
                  <Star className="h-5 w-5 text-yellow-500 mr-2" />
                  <span className="text-gray-300">{course.rating} rating</span>
                </div>
                <div className="flex items-center">
                  <BookOpen className="h-5 w-5 text-green-500 mr-2" />
                  <span className="text-gray-300">{course.level}</span>
                </div>
              </div>

              <div className="mb-8">
                <h2 className="text-xl font-semibold text-white mb-4">Course Syllabus</h2>
                <ul className="space-y-3">
                  {course.syllabus.map((item, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-green-500 mr-3 mt-0.5" />
                      <span className="text-gray-300">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="text-xl font-semibold text-white mb-4">Requirements</h2>
                <ul className="space-y-3">
                  {course.requirements.map((item, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-green-500 mr-3 mt-0.5" />
                      <span className="text-gray-300">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gray-800 rounded-lg p-6 sticky top-6"
          >
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-white mb-2">
                {course.price === "Free" ? "Enroll Now" : course.price}
              </h3>
              <p className="text-gray-400">Get instant access to the course</p>
            </div>

            <button
              onClick={handleEnroll}
              disabled={enrolling}
              className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white px-6 py-3 rounded-lg hover:from-green-700 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed mb-6"
            >
              {enrolling ? 'Enrolling...' : 'Enroll Now'}
            </button>

            <div className="space-y-4">
              <div className="flex items-center">
                <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                <span className="text-gray-300">Lifetime access</span>
              </div>
              <div className="flex items-center">
                <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                <span className="text-gray-300">Certificate of completion</span>
              </div>
              <div className="flex items-center">
                <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                <span className="text-gray-300">Community support</span>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

export default CourseEnroll;