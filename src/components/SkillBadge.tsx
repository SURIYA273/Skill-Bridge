import React from 'react';
import { motion } from 'framer-motion';
import { Award, Lock, CheckCircle } from 'lucide-react';
import type { SkillBadge as SkillBadgeType } from '../types/database';

interface SkillBadgeProps {
  badge: SkillBadgeType;
  earned?: boolean;
  onEarn?: () => void;
  showRequirements?: boolean;
}

const levelColors = {
  beginner: 'from-green-500 to-green-600',
  intermediate: 'from-blue-500 to-blue-600',
  advanced: 'from-purple-500 to-purple-600',
  expert: 'from-orange-500 to-orange-600'
};

function SkillBadge({ badge, earned = false, onEarn, showRequirements = false }: SkillBadgeProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.05 }}
      className={`relative bg-gray-800 rounded-lg p-4 ${earned ? 'border-2 border-green-500' : ''}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center">
          <div className={`h-12 w-12 rounded-full bg-gradient-to-br ${levelColors[badge.level]} flex items-center justify-center`}>
            <Award className="h-6 w-6 text-white" />
          </div>
          <div className="ml-4">
            <h3 className="text-lg font-semibold text-white">{badge.name}</h3>
            <p className="text-sm text-gray-400">{badge.category}</p>
          </div>
        </div>
        {earned ? (
          <CheckCircle className="h-6 w-6 text-green-500" />
        ) : (
          <Lock className="h-6 w-6 text-gray-500" />
        )}
      </div>

      <p className="mt-3 text-gray-300">{badge.description}</p>

      {showRequirements && (
        <div className="mt-4">
          <h4 className="text-sm font-semibold text-white mb-2">Requirements:</h4>
          <ul className="space-y-1">
            {badge.requirements.map((req, index) => (
              <li key={index} className="text-sm text-gray-400 flex items-center">
                <span className="h-1.5 w-1.5 bg-gray-500 rounded-full mr-2" />
                {req}
              </li>
            ))}
          </ul>
        </div>
      )}

      {!earned && onEarn && (
        <button
          onClick={onEarn}
          className="mt-4 w-full bg-gradient-to-r from-green-600 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-green-700 hover:to-blue-700 transition-all duration-300"
        >
          Start Challenge
        </button>
      )}
    </motion.div>
  );
}

export default SkillBadge;