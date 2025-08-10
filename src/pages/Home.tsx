import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, TrendingUp, Award, Users, Search, Building2, BookOpen, Calculator } from 'lucide-react';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { useInView } from 'react-intersection-observer';

function Home() {
  const [statsRef, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="bg-gray-900">
      {/* Hero Section */}
      <div className="relative overflow-hidden min-h-screen flex items-center">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg"
            alt="Team working together"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-900/95 to-gray-900/50"></div>
        </div>
        
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1 },
          }}
          transition={{ duration: 0.8 }}
          className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32"
        >
          <motion.h1 
            variants={fadeInUp}
            transition={{ delay: 0.2 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6"
          >
            Empowering Sustainable Careers for a Better Tomorrow
          </motion.h1>
          <motion.p 
            variants={fadeInUp}
            transition={{ delay: 0.4 }}
            className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl"
          >
            Discover ethical jobs. Upskill smartly. Build a better future.
          </motion.p>
          <motion.div 
            variants={fadeInUp}
            transition={{ delay: 0.6 }}
            className="flex flex-wrap gap-4"
          >
            <Link
              to="/jobs"
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-green-600 hover:bg-green-700 transition-all duration-300 transform hover:scale-105"
            >
              <Briefcase className="mr-2 h-5 w-5" />
              Explore Jobs
            </Link>
            <Link
              to="/post-job"
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-all duration-300 transform hover:scale-105"
            >
              <Building2 className="mr-2 h-5 w-5" />
              Join as Employer
            </Link>
            <Link
              to="/courses"
              className="inline-flex items-center px-6 py-3 border-2 border-indigo-500 text-base font-medium rounded-md text-white hover:bg-indigo-500 transition-all duration-300 transform hover:scale-105"
            >
              <BookOpen className="mr-2 h-5 w-5" />
              Start Learning
            </Link>
          </motion.div>
        </motion.div>
      </div>

      {/* Live Stats Section */}
      <div ref={statsRef} className="bg-gradient-to-b from-gray-900 to-gray-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {inView && (
              <>
                <StatCard number={1000} label="Jobs Posted" />
                <StatCard number={500} label="Verified Employers" />
                <StatCard number={10000} label="Active Job Seekers" />
                <StatCard number={95} label="Success Rate" suffix="%" />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          className="text-center mb-12"
        >
          <h2 className="text-3xl font-bold text-white mb-4">Why Choose SkillBridge?</h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Join a community dedicated to fair wages, sustainable careers, and ethical employment practices.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <FeatureCard
            icon={<Search className="h-6 w-6" />}
            title="Find Sustainable Jobs"
            description="Browse jobs from verified ethical employers offering fair wages"
            delay={0.2}
          />
          <FeatureCard
            icon={<BookOpen className="h-6 w-6" />}
            title="Upskill Yourself"
            description="Access curated courses in sustainable industries"
            delay={0.4}
          />
          <FeatureCard
            icon={<Calculator className="h-6 w-6" />}
            title="Fair Wage Calculator"
            description="Know your worth with our industry-standard calculator"
            delay={0.6}
          />
          <FeatureCard
            icon={<Users className="h-6 w-6" />}
            title="Join Community"
            description="Connect with mentors and like-minded professionals"
            delay={0.8}
          />
        </div>
      </div>

      {/* Latest Jobs Section */}
      <div className="bg-gradient-to-b from-gray-800 to-gray-900 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-white mb-4">Latest Sustainable Jobs</h2>
            <p className="text-gray-400">Discover opportunities in ethical and sustainable industries</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <JobCard
              title="Solar Panel Installer"
              company="GreenEnergy Co"
              location="Remote"
              salary="$45,000 - $65,000"
              tags={['Green Energy', 'Technical', 'Full-time']}
              delay={0.2}
            />
            <JobCard
              title="Sustainable Fashion Designer"
              company="EcoStyle"
              location="New York"
              salary="$60,000 - $80,000"
              tags={['Fashion', 'Creative', 'Full-time']}
              delay={0.4}
            />
            <JobCard
              title="Organic Farm Manager"
              company="Pure Earth Farms"
              location="California"
              salary="$50,000 - $70,000"
              tags={['Agriculture', 'Management', 'Full-time']}
              delay={0.6}
            />
          </div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="text-center mt-12"
          >
            <Link
              to="/jobs"
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 transition-all duration-300 transform hover:scale-105"
            >
              View All Jobs
              <TrendingUp className="ml-2 h-5 w-5" />
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description, delay }: { 
  icon: React.ReactNode; 
  title: string; 
  description: string;
  delay: number;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 },
      }}
      transition={{ delay }}
      className="bg-gray-800 p-6 rounded-lg hover:bg-gray-700 transition-all duration-300 transform hover:scale-105"
    >
      <div className="flex items-center justify-center h-12 w-12 rounded-md bg-gradient-to-r from-green-500 to-blue-500 text-white mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-medium text-white mb-2">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </motion.div>
  );
}

function JobCard({ title, company, location, salary, tags, delay }: {
  title: string;
  company: string;
  location: string;
  salary: string;
  tags: string[];
  delay: number;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 },
      }}
      transition={{ delay }}
      className="bg-gray-700 p-6 rounded-lg hover:bg-gray-600 transition-all duration-300 transform hover:scale-105"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-medium text-white mb-2">{title}</h3>
          <p className="text-gray-300 mb-2">{company}</p>
        </div>
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          Live
        </span>
      </div>
      <div className="flex items-center text-gray-400 mb-3">
        <span>{location}</span>
        <span className="mx-2">•</span>
        <span>{salary}</span>
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        {tags.map((tag, index) => (
          <span
            key={index}
            className="px-2 py-1 bg-gray-800 text-gray-300 text-sm rounded"
          >
            {tag}
          </span>
        ))}
      </div>
      <button className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white px-4 py-2 rounded hover:from-green-700 hover:to-blue-700 transition-all duration-300 transform hover:scale-105">
        Apply Now
      </button>
    </motion.div>
  );
}

function StatCard({ number, label, suffix = "+" }: { number: number; label: string; suffix?: string }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={{
        hidden: { opacity: 0, scale: 0.8 },
        visible: { opacity: 1, scale: 1 },
      }}
      className="text-center p-6 bg-gray-800 rounded-lg"
    >
      <div className="text-3xl font-bold bg-gradient-to-r from-green-500 to-blue-500 bg-clip-text text-transparent mb-2">
        <CountUp end={number} duration={2.5} separator="," />
        {suffix}
      </div>
      <div className="text-gray-400">{label}</div>
    </motion.div>
  );
}

export default Home;