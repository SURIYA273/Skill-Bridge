import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { DollarSign, Calculator, Info, Building2, MapPin, Briefcase, TrendingUp } from 'lucide-react';

const industries = [
  "Green Energy",
  "Sustainable Fashion",
  "Organic Agriculture",
  "Conservation",
  "Eco-Tourism",
  "Waste Management",
  "Clean Technology",
  "Sustainable Construction",
  "Renewable Materials",
  "Environmental Consulting"
];

const experienceLevels = [
  "Entry Level (0-2 years)",
  "Mid Level (3-5 years)",
  "Senior Level (6-10 years)",
  "Expert Level (10+ years)",
];

const locations = [
  "Remote",
  "New York",
  "California",
  "Texas",
  "Florida",
  "Washington",
  "Colorado",
  "Oregon",
  "Global",
];

const jobRoles = [
  "Solar Energy Technician",
  "Sustainability Consultant",
  "Environmental Engineer",
  "Green Building Architect",
  "Waste Management Specialist",
  "Conservation Scientist",
  "Renewable Energy Developer",
  "Eco-Fashion Designer",
  "Urban Agriculture Specialist",
  "Environmental Policy Analyst"
];

function WageCalculator() {
  const [jobRole, setJobRole] = useState("");
  const [industry, setIndustry] = useState("");
  const [experience, setExperience] = useState("");
  const [location, setLocation] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [currentSalary, setCurrentSalary] = useState("");

  const calculateWage = () => {
    const baseWage = {
      "Solar Energy Technician": 55000,
      "Sustainability Consultant": 75000,
      "Environmental Engineer": 80000,
      "Green Building Architect": 85000,
      "Waste Management Specialist": 60000,
      "Conservation Scientist": 65000,
      "Renewable Energy Developer": 90000,
      "Eco-Fashion Designer": 70000,
      "Urban Agriculture Specialist": 55000,
      "Environmental Policy Analyst": 70000,
    }[jobRole] || 60000;

    const industryMultiplier = {
      "Green Energy": 1.2,
      "Sustainable Fashion": 1.1,
      "Organic Agriculture": 1.0,
      "Conservation": 1.0,
      "Eco-Tourism": 0.9,
      "Waste Management": 1.1,
      "Clean Technology": 1.3,
      "Sustainable Construction": 1.2,
      "Renewable Materials": 1.1,
      "Environmental Consulting": 1.2,
    }[industry] || 1;

    const experienceMultiplier = {
      "Entry Level (0-2 years)": 1,
      "Mid Level (3-5 years)": 1.5,
      "Senior Level (6-10 years)": 2,
      "Expert Level (10+ years)": 2.5,
    }[experience] || 1;

    const locationMultiplier = {
      "Remote": 1,
      "New York": 1.4,
      "California": 1.35,
      "Texas": 0.95,
      "Florida": 1,
      "Washington": 1.2,
      "Colorado": 1.1,
      "Oregon": 1.1,
      "Global": 1,
    }[location] || 1;

    const calculatedWage = baseWage * industryMultiplier * experienceMultiplier * locationMultiplier;
    const minWage = Math.round((calculatedWage * 0.9) / 1000) * 1000;
    const maxWage = Math.round((calculatedWage * 1.1) / 1000) * 1000;
    const marketAverage = Math.round(calculatedWage / 1000) * 1000;

    return { minWage, maxWage, marketAverage };
  };

  const handleCalculate = () => {
    if (jobRole && industry && experience && location) {
      setShowResult(true);
    }
  };

  const { minWage, maxWage, marketAverage } = calculateWage();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-800 rounded-lg p-8"
      >
        <div className="flex items-center justify-center mb-8">
          <Calculator className="h-12 w-12 text-green-500 mr-4" />
          <h1 className="text-3xl font-bold text-white">Fair Wage Calculator</h1>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Job Role
            </label>
            <select
              value={jobRole}
              onChange={(e) => setJobRole(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-green-500"
            >
              <option value="">Select Job Role</option>
              {jobRoles.map(role => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Industry
            </label>
            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-green-500"
            >
              <option value="">Select Industry</option>
              {industries.map(ind => (
                <option key={ind} value={ind}>{ind}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Experience Level
            </label>
            <select
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-green-500"
            >
              <option value="">Select Experience</option>
              {experienceLevels.map(exp => (
                <option key={exp} value={exp}>{exp}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Location
            </label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-green-500"
            >
              <option value="">Select Location</option>
              {locations.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleCalculate}
            disabled={!jobRole || !industry || !experience || !location}
            className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white px-6 py-3 rounded-lg hover:from-green-700 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Calculate Fair Wage
          </button>

          {showResult && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 space-y-6"
            >
              <div className="bg-gray-700 rounded-lg p-6">
                <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
                  <DollarSign className="h-6 w-6 text-green-500 mr-2" />
                  Estimated Fair Wage Range
                </h3>
                <div className="text-3xl font-bold text-green-500 mb-4">
                  ${minWage.toLocaleString()} - ${maxWage.toLocaleString()}
                </div>
                <div className="text-sm text-gray-400 mb-4">
                  Market Average: ${marketAverage.toLocaleString()}
                </div>
                <div className="flex items-start text-sm text-gray-400">
                  <Info className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                  <p>
                    This estimate is based on industry standards, location, and experience level.
                    Actual salaries may vary based on specific employer and additional factors.
                  </p>
                </div>
              </div>

              <div>
                <button
                  onClick={() => setShowComparison(!showComparison)}
                  className="w-full bg-gray-700 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-all duration-300 flex items-center justify-center"
                >
                  <TrendingUp className="h-5 w-5 mr-2" />
                  {showComparison ? 'Hide Comparison' : 'Compare with Current Salary'}
                </button>

                {showComparison && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-4"
                  >
                    <div className="flex gap-4">
                      <input
                        type="number"
                        value={currentSalary}
                        onChange={(e) => setCurrentSalary(e.target.value)}
                        placeholder="Enter your current salary"
                        className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-green-500"
                      />
                    </div>
                    {currentSalary && (
                      <div className="mt-4 p-4 bg-gray-700 rounded-lg">
                        <p className="text-white mb-2">
                          {Number(currentSalary) < minWage ? (
                            <span className="text-red-500">Your current salary is below the estimated fair range</span>
                          ) : Number(currentSalary) > maxWage ? (
                            <span className="text-green-500">Your current salary is above the estimated fair range</span>
                          ) : (
                            <span className="text-blue-500">Your current salary is within the estimated fair range</span>
                          )}
                        </p>
                        <div className="h-4 bg-gray-600 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500"
                            style={{
                              width: `${Math.min(100, (Number(currentSalary) / maxWage) * 100)}%`
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default WageCalculator;