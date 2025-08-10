import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, BookOpen, Star, Clock, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import CommunitiesSidebar from '../components/CommunitiesSidebar';

const coursesData = [
  {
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
  },
  {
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
  },
  // Add more courses as needed
];

const categories = ["All", "Green Energy", "Sustainable Fashion", "Agriculture", "Tech", "Conservation"];
const levels = ["All", "Beginner", "Intermediate", "Advanced"];
const prices = ["All", "Free", "Paid"];

function Courses() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLevel, setSelectedLevel] = useState("All");
  const [selectedPrice, setSelectedPrice] = useState("All");

  const filteredCourses = coursesData.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || course.category === selectedCategory;
    const matchesLevel = selectedLevel === "All" || course.level === selectedLevel;
    const matchesPrice = selectedPrice === "All" || 
                        (selectedPrice === "Free" && course.price === "Free") ||
                        (selectedPrice === "Paid" && course.price !== "Free");

    return matchesSearch && matchesCategory && matchesLevel && matchesPrice;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Search and Filters */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:border-indigo-500 text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500"
          >
            {levels.map(level => (
              <option key={level} value={level}>{level}</option>
            ))}
          </select>

          <select
            value={selectedPrice}
            onChange={(e) => setSelectedPrice(e.target.value)}
            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500"
          >
            {prices.map(price => (
              <option key={price} value={price}>{price}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-3">
          {/* Courses Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredCourses.map((course, index) => (
              <CourseCard key={course.id} course={course} index={index} />
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          <CommunitiesSidebar />
        </div>
      </div>
    </div>
  );
}

function CourseCard({ course, index }: { course: any; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-gray-800 rounded-lg overflow-hidden hover:transform hover:scale-105 transition-all duration-300"
    >
      <div className="relative h-48">
        <img
          src={course.image}
          alt={course.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-2 right-2 bg-gray-900/80 px-3 py-1 rounded-full text-white">
          {course.price}
        </div>
      </div>

      <div className="p-6">
        <h3 className="text-xl font-semibold text-white mb-2">{course.title}</h3>
        <p className="text-gray-400 mb-4">{course.platform}</p>

        <div className="flex flex-wrap gap-4 text-sm text-gray-400 mb-4">
          <div className="flex items-center">
            <Clock className="h-4 w-4 mr-1" />
            {course.duration}
          </div>
          <div className="flex items-center">
            <Star className="h-4 w-4 mr-1 text-yellow-500" />
            {course.rating}
          </div>
          <div className="flex items-center">
            <Users className="h-4 w-4 mr-1" />
            {course.students} students
          </div>
        </div>

        <Link
          to={`/course/${course.id}`}
          className="block w-full bg-gradient-to-r from-green-600 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-green-700 hover:to-blue-700 transition-all duration-300 text-center"
        >
          Enroll Now
        </Link>
      </div>
    </motion.div>
  );
}

export default Courses;