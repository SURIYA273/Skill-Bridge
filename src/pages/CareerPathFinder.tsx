import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useSupabaseClient, useSession } from '@supabase/auth-helpers-react';
import { Heart, Briefcase, Target, ChevronRight, Award, BookOpen, Code2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface Question {
  id: number;
  text: string;
  options: string[];
  icon: React.ReactNode;
}

const questions: Question[] = [
  {
    id: 1,
    text: "What do you love doing?",
    options: [
      "Building & Creating",
      "Solving Problems",
      "Helping Others",
      "Leading Teams",
      "Analyzing Data",
      "Designing",
      "Environmental Impact",
      "Innovation"
    ],
    icon: <Heart className="h-8 w-8 text-pink-500" />
  },
  {
    id: 2,
    text: "What skills do you have?",
    options: [
      "Programming",
      "Design",
      "Project Management",
      "Data Analysis",
      "Communication",
      "Problem Solving",
      "Leadership",
      "Research"
    ],
    icon: <Award className="h-8 w-8 text-yellow-500" />
  },
  {
    id: 3,
    text: "What's your dream job?",
    options: [
      "Software Developer",
      "Sustainability Consultant",
      "Product Manager",
      "Data Scientist",
      "UX Designer",
      "Project Lead",
      "Environmental Engineer",
      "Research Scientist"
    ],
    icon: <Target className="h-8 w-8 text-blue-500" />
  }
];

const careerPaths = {
  tech: {
    title: "Technology & Innovation",
    roles: ["Software Developer", "Data Scientist", "DevOps Engineer"],
    skills: ["Programming", "Problem Solving", "System Design"],
    courses: ["Full-Stack Development", "AI & Machine Learning", "Cloud Computing"]
  },
  sustainability: {
    title: "Environmental Sustainability",
    roles: ["Sustainability Consultant", "Environmental Engineer", "Green Energy Specialist"],
    skills: ["Environmental Science", "Project Management", "Data Analysis"],
    courses: ["Sustainable Development", "Green Energy Systems", "Environmental Impact Assessment"]
  },
  design: {
    title: "Design & User Experience",
    roles: ["UX Designer", "Product Designer", "Design Systems Engineer"],
    skills: ["UI/UX Design", "User Research", "Visual Design"],
    courses: ["User Experience Design", "Design Systems", "Interface Design"]
  }
};

function CareerPathFinder() {
  const navigate = useNavigate();
  const session = useSession();
  const supabase = useSupabaseClient();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [recommendedPath, setRecommendedPath] = useState<keyof typeof careerPaths>('tech');

  const handleAnswer = async (answer: string) => {
    const newAnswers = [...answers, answer];
    setAnswers(newAnswers);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      // Simple matching logic - can be made more sophisticated
      const techKeywords = ["Programming", "Software", "Data", "Problem Solving"];
      const sustainabilityKeywords = ["Environmental", "Sustainability", "Green", "Impact"];
      const designKeywords = ["Design", "UX", "Creating", "Visual"];

      const matchScore = {
        tech: 0,
        sustainability: 0,
        design: 0
      };

      newAnswers.forEach(ans => {
        if (techKeywords.some(keyword => ans.includes(keyword))) matchScore.tech++;
        if (sustainabilityKeywords.some(keyword => ans.includes(keyword))) matchScore.sustainability++;
        if (designKeywords.some(keyword => ans.includes(keyword))) matchScore.design++;
      });

      const path = Object.entries(matchScore).reduce((a, b) => b[1] > a[1] ? b : a)[0] as keyof typeof careerPaths;
      setRecommendedPath(path);

      // Save user preferences
      if (session?.user?.id) {
        try {
          const { error } = await supabase
            .from('profiles')
            .update({
              career_interests: newAnswers,
              recommended_path: path
            })
            .eq('user_id', session.user.id);

          if (error) throw error;
        } catch (error) {
          console.error('Error saving preferences:', error);
          toast.error('Failed to save your preferences');
        }
      }

      setShowResults(true);
    }
  };

  const handleComplete = () => {
    toast.success('Your career path has been saved!');
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gray-900 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {!showResults ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-800 rounded-lg p-8"
          >
            <div className="flex items-center justify-center mb-8">
              <Code2 className="h-12 w-12 text-indigo-500 mr-4" />
              <h1 className="text-3xl font-bold text-white">Find Your Path</h1>
            </div>

            {/* Progress Bar */}
            <div className="mb-8">
              <div className="h-2 bg-gray-700 rounded-full">
                <div
                  className="h-2 bg-gradient-to-r from-green-500 to-blue-500 rounded-full transition-all duration-300"
                  style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                />
              </div>
            </div>

            <div className="text-center mb-8">
              <div className="flex justify-center mb-4">
                {questions[currentQuestion].icon}
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">
                {questions[currentQuestion].text}
              </h2>
              <p className="text-gray-400">
                Question {currentQuestion + 1} of {questions.length}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {questions[currentQuestion].options.map((option, index) => (
                <motion.button
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => handleAnswer(option)}
                  className="bg-gray-700 hover:bg-gray-600 text-white p-4 rounded-lg transition-colors duration-300 text-left flex items-center justify-between group"
                >
                  <span>{option}</span>
                  <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-white transition-colors" />
                </motion.button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-800 rounded-lg p-8"
          >
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white mb-4">Your Career Path</h2>
              <p className="text-gray-400">Based on your interests and skills</p>
            </div>

            <div className="mb-8">
              <div className="bg-gray-700 rounded-lg p-6 mb-6">
                <h3 className="text-xl font-bold text-white mb-4">
                  {careerPaths[recommendedPath].title}
                </h3>

                <div className="space-y-6">
                  <div>
                    <h4 className="text-lg font-semibold text-white mb-2 flex items-center">
                      <Briefcase className="h-5 w-5 text-blue-500 mr-2" />
                      Recommended Roles
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {careerPaths[recommendedPath].roles.map((role, index) => (
                        <div key={index} className="bg-gray-600 rounded-lg px-4 py-2 text-gray-300">
                          {role}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-lg font-semibold text-white mb-2 flex items-center">
                      <Award className="h-5 w-5 text-yellow-500 mr-2" />
                      Key Skills to Develop
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {careerPaths[recommendedPath].skills.map((skill, index) => (
                        <div key={index} className="bg-gray-600 rounded-lg px-4 py-2 text-gray-300">
                          {skill}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-lg font-semibold text-white mb-2 flex items-center">
                      <BookOpen className="h-5 w-5 text-green-500 mr-2" />
                      Recommended Courses
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {careerPaths[recommendedPath].courses.map((course, index) => (
                        <div key={index} className="bg-gray-600 rounded-lg px-4 py-2 text-gray-300">
                          {course}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={handleComplete}
                className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white px-6 py-3 rounded-lg hover:from-green-700 hover:to-blue-700 transition-all duration-300"
              >
                Continue to Dashboard
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default CareerPathFinder;