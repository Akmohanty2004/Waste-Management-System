import React from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Clock,
  Hammer,
  Camera,
  CheckCircle2,
  Award,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { AnimatedNumber } from './MotionPrimitives';
import './CleanupFunnel.css';

const CleanupFunnel = ({
  title = 'Waste Cleanup Conversion Funnel',
  subtitle = 'Live stage-by-stage progression from report submission to verified payout',
  stages = [],
}) => {
  const defaultIcons = {
    reported: FileText,
    pending: Clock,
    accepted: Hammer,
    verification: Camera,
    completed: CheckCircle2,
    settled: Award,
  };

  return (
    <motion.div
      className="funnel-glass-card ring-1 ring-white/95 backdrop-blur-2xl shadow-glass"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <div className="funnel-header">
        <div className="funnel-title-wrap">
          <span className="funnel-badge-icon">
            <Filter size={16} />
          </span>
          <div>
            <h3>{title}</h3>
            <p>{subtitle}</p>
          </div>
        </div>
      </div>

      <div className="funnel-stages-row">
        {stages.map((stage, index) => {
          const IconComponent = stage.icon || defaultIcons[stage.key] || FileText;
          return (
            <React.Fragment key={stage.key || stage.label}>
              <motion.div
                className={`funnel-stage-node tone-${stage.tone || 'blue'}`}
                initial={{ opacity: 0, scale: 0.85, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.07 }}
                whileHover={{ y: -5, scale: 1.05 }}
              >
                <div className={`funnel-circle tone-${stage.tone || 'blue'}`}>
                  <IconComponent size={22} />
                </div>
                <span className="funnel-stage-count">
                  <AnimatedNumber value={stage.count || 0} />
                </span>
                <span className="funnel-stage-label">{stage.label}</span>
                {stage.sublabel && (
                  <span className="funnel-stage-sub">{stage.sublabel}</span>
                )}
              </motion.div>

              {index < stages.length - 1 && (
                <motion.div
                  className="funnel-connector"
                  initial={{ opacity: 0, scaleX: 0 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  transition={{ duration: 0.35, delay: index * 0.07 + 0.1 }}
                >
                  <ArrowRight size={17} />
                </motion.div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </motion.div>
  );
};

export default CleanupFunnel;
