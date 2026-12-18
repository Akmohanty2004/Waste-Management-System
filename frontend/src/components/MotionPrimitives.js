import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const glassEase = [0.22, 1, 0.36, 1];

export const containerStagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.03,
    },
  },
};

export const itemFadeUp = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.42, ease: glassEase },
  },
};

export const AnimatedPage = ({ children, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.38, ease: glassEase }}
    className={className}
  >
    {children}
  </motion.div>
);

export const MotionCard = ({
  children,
  className = '',
  delay = 0,
  hoverLift = -5,
  onClick,
  style,
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20, scale: 0.97 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ duration: 0.45, delay, ease: glassEase }}
    whileHover={{
      y: hoverLift,
      scale: 1.01,
      transition: { duration: 0.22, ease: 'easeOut' },
    }}
    whileTap={onClick ? { scale: 0.985 } : undefined}
    onClick={onClick}
    className={className}
    style={style}
  >
    {children}
  </motion.div>
);

export const AnimatedText = ({
  children,
  as = 'div',
  className = '',
  delay = 0,
  style,
}) => {
  const Component = motion[as] || motion.div;
  return (
    <Component
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, delay, ease: glassEase }}
      className={className}
      style={style}
    >
      {children}
    </Component>
  );
};

export const StaggerGrid = ({ children, className = '' }) => (
  <motion.div
    variants={containerStagger}
    initial="hidden"
    animate="show"
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerItem = ({ children, className = '', onClick, style }) => (
  <motion.div
    variants={itemFadeUp}
    whileHover={{ y: -4, transition: { duration: 0.2 } }}
    onClick={onClick}
    className={className}
    style={style}
  >
    {children}
  </motion.div>
);

export const AnimatedNumber = ({
  value = 0,
  prefix = '',
  suffix = '',
  decimals = 0,
  duration = 700,
}) => {
  const numericTarget = Number(value) || 0;
  const [displayValue, setDisplayValue] = useState(numericTarget);

  useEffect(() => {
    let frameId;
    const startVal = displayValue;
    const diff = numericTarget - startVal;
    if (Math.abs(diff) < 0.001) {
      setDisplayValue(numericTarget);
      return;
    }

    const startTime = performance.now();
    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(startVal + diff * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };
    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numericTarget]);

  const formatted = displayValue.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

export const GlassModal = ({ isOpen, onClose, children, className = '' }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div
        className="modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
      >
        <motion.div
          className={`modal-content ${className}`}
          initial={{ opacity: 0, scale: 0.92, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          onClick={(e) => e.stopPropagation()}
        >
          {children}
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);
