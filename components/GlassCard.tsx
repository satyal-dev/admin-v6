import React from 'react';
import { motion, useReducedMotion, MotionProps } from 'framer-motion';

interface GlassCardProps extends MotionProps {
  className?: string;
  children?: React.ReactNode;
}

export const GlassCard: React.FC<GlassCardProps> = ({ className = '', children, ...motionProps }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={false}
      whileHover={
        shouldReduceMotion
          ? {}
          : {
              y: -2,
              boxShadow: '0 25px 45px rgba(30, 64, 175, 0.18)',
            }
      }
      whileTap={shouldReduceMotion ? {} : { scale: 0.99 }}
      transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
      className={`
        relative overflow-hidden rounded-[28px] border border-slate-800/70 bg-slate-900/80
        backdrop-blur-[16px] shadow-[0_24px_60px_rgba(0,0,0,0.35)] transition-transform duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${className}
      `}
      {...motionProps}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-slate-900/50 via-slate-900/20 to-slate-900/5"
      />
      <div className="relative">{children}</div>
    </motion.div>
  );
};
