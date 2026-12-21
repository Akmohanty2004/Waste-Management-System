import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';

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
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.4, ease: glassEase }}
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
  enableTilt = true,
  onClick,
  style,
}) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [4.5, -4.5]), {
    stiffness: 260,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-4.5, 4.5]), {
    stiffness: 260,
    damping: 22,
  });

  const handleMouseMove = (event) => {
    if (!enableTilt) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    x.set((event.clientX - rect.left) / rect.width - 0.5);
    y.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, delay, ease: glassEase }}
      whileHover={{
        y: hoverLift,
        transition: { duration: 0.2, ease: 'easeOut' },
      }}
      whileTap={onClick ? { scale: 0.985 } : undefined}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`metal-sheen ${className}`}
      style={{
        transformPerspective: enableTilt ? 1000 : undefined,
        rotateX: enableTilt ? rotateX : 0,
        rotateY: enableTilt ? rotateY : 0,
        transformStyle: enableTilt ? 'preserve-3d' : undefined,
        ...style,
      }}
    >
      {children}
    </motion.div>
  );
};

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
    const startTime = performance.now();
    const startValue = displayValue;

    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(startValue + (numericTarget - startValue) * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numericTarget, duration]);

  const formatted =
    decimals > 0
      ? displayValue.toFixed(decimals)
      : Math.round(displayValue).toLocaleString('en-IN');

  return (
    <span>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

export const GlassModal = ({ isOpen, onClose, children, maxWidth = 'max-w-lg' }) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className={`modal-content ${maxWidth}`}
            initial={{ opacity: 0, scale: 0.9, y: 18, rotateX: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={{ duration: 0.28, ease: glassEase }}
            style={{ transformPerspective: 1000 }}
            onClick={(e) => e.stopPropagation()}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
