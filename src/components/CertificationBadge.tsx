import React from 'react';
import { motion } from 'framer-motion';
import { Shield, ExternalLink, Clock } from 'lucide-react';
import type { VerifiedCertification } from '../types/database';

interface CertificationBadgeProps {
  certification: VerifiedCertification;
}

const statusColors = {
  pending: 'text-yellow-500 bg-yellow-500/10',
  verified: 'text-green-500 bg-green-500/10',
  expired: 'text-red-500 bg-red-500/10'
};

function CertificationBadge({ certification }: CertificationBadgeProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      className="bg-gray-800 rounded-lg p-4"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div className="ml-3">
            <h3 className="text-lg font-semibold text-white">{certification.name}</h3>
            <p className="text-sm text-gray-400">{certification.issuer}</p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm ${statusColors[certification.status]}`}>
          {certification.status.charAt(0).toUpperCase() + certification.status.slice(1)}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm">
        <div className="flex items-center text-gray-400">
          <Clock className="h-4 w-4 mr-1" />
          {new Date(certification.date_earned).toLocaleDateString()}
        </div>
        <a
          href={certification.verification_url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center text-blue-500 hover:text-blue-400 transition-colors"
        >
          Verify
          <ExternalLink className="h-4 w-4 ml-1" />
        </a>
      </div>
    </motion.div>
  );
}

export default CertificationBadge;