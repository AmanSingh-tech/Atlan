import React from 'react';
import { motion } from 'framer-motion';
import { Loader2, Sparkles } from 'lucide-react';

// Enhanced Loading Spinner
export const EnhancedLoader: React.FC<{
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'dots' | 'pulse' | 'gradient';
  message?: string;
}> = ({ size = 'md', variant = 'default', message }) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12'
  };

  if (variant === 'dots') {
    return (
      <div className="flex items-center justify-center gap-1">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 bg-accent-500 rounded-full"
            animate={{
              scale: [1, 1.5, 1],
              opacity: [1, 0.5, 1],
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
        {message && <span className="ml-3 text-sm text-dark-300">{message}</span>}
      </div>
    );
  }

  if (variant === 'pulse') {
    return (
      <div className="flex flex-col items-center gap-3">
        <motion.div
          className={`${sizes[size]} bg-accent-500 rounded-full`}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [1, 0.7, 1],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        {message && <span className="text-sm text-dark-300">{message}</span>}
      </div>
    );
  }

  if (variant === 'gradient') {
    return (
      <div className="flex flex-col items-center gap-3">
        <div className={`${sizes[size]} relative`}>
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-accent-400 via-purple-500 to-pink-500 rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          />
          <div className="absolute inset-1 bg-dark-900 rounded-full" />
        </div>
        {message && <span className="text-sm text-dark-300">{message}</span>}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Loader2 className={`${sizes[size]} text-accent-500 animate-spin`} />
      {message && <span className="text-sm text-dark-300">{message}</span>}
    </div>
  );
};

// Skeleton Loading Components
export const ActivityCardSkeleton: React.FC = () => (
  <div className="professional-card p-6 animate-pulse">
    <div className="flex items-start gap-3 mb-4">
      <div className="w-12 h-12 bg-dark-600 rounded-lg" />
      <div className="flex-1">
        <div className="h-5 bg-dark-600 rounded w-3/4 mb-2" />
        <div className="flex gap-2">
          <div className="h-4 bg-dark-600 rounded w-16" />
          <div className="h-4 bg-dark-600 rounded w-12" />
        </div>
      </div>
    </div>
    <div className="h-3 bg-dark-600 rounded w-full mb-2" />
    <div className="h-3 bg-dark-600 rounded w-2/3 mb-4" />
    <div className="grid grid-cols-2 gap-3">
      <div className="h-12 bg-dark-600 rounded" />
      <div className="h-12 bg-dark-600 rounded" />
    </div>
  </div>
);

export const ScheduleSkeleton: React.FC = () => (
  <div className="space-y-4">
    {[1, 2, 3].map((i) => (
      <div key={i} className="flex gap-4 animate-pulse">
        <div className="w-16 h-4 bg-dark-600 rounded" />
        <div className="w-4 h-4 bg-dark-600 rounded-full" />
        <div className="flex-1">
          <ActivityCardSkeleton />
        </div>
      </div>
    ))}
  </div>
);

// Enhanced Page Transitions
export const PageTransition: React.FC<{
  children: React.ReactNode;
  variant?: 'fade' | 'slide' | 'scale' | 'blur';
}> = ({ children, variant = 'fade' }) => {
  const variants = {
    fade: {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
    },
    slide: {
      initial: { opacity: 0, x: 20 },
      animate: { opacity: 1, x: 0 },
      exit: { opacity: 0, x: -20 },
    },
    scale: {
      initial: { opacity: 0, scale: 0.95 },
      animate: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 0.95 },
    },
    blur: {
      initial: { opacity: 0, filter: 'blur(4px)' },
      animate: { opacity: 1, filter: 'blur(0px)' },
      exit: { opacity: 0, filter: 'blur(4px)' },
    },
  };

  return (
    <motion.div
      initial={variants[variant].initial}
      animate={variants[variant].animate}
      exit={variants[variant].exit}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
};

// Floating Action Button with Animations
export const FloatingActionButton: React.FC<{
  onClick: () => void;
  icon?: React.ReactNode;
  label?: string;
  variant?: 'primary' | 'secondary' | 'success' | 'magic';
  size?: 'sm' | 'md' | 'lg';
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
}> = ({ 
  onClick, 
  icon = <Sparkles className="w-5 h-5" />, 
  label,
  variant = 'primary',
  size = 'md',
  position = 'bottom-right'
}) => {
  const positions = {
    'bottom-right': 'fixed bottom-6 right-6',
    'bottom-left': 'fixed bottom-6 left-6',
    'top-right': 'fixed top-6 right-6',
    'top-left': 'fixed top-6 left-6',
  };

  const sizes = {
    sm: 'w-12 h-12',
    md: 'w-14 h-14',
    lg: 'w-16 h-16',
  };

  const variants = {
    primary: 'bg-accent-500 hover:bg-accent-600 text-white shadow-accent-500/25',
    secondary: 'bg-dark-600 hover:bg-dark-500 text-white shadow-dark-900/25',
    success: 'bg-green-500 hover:bg-green-600 text-white shadow-green-500/25',
    magic: 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-purple-500/25',
  };

  return (
    <div className={positions[position]}>
      <motion.button
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.95 }}
        onClick={onClick}
        className={`
          ${sizes[size]} ${variants[variant]}
          rounded-full shadow-xl z-50 flex items-center justify-center
          backdrop-blur-sm transition-all duration-200
          group overflow-hidden relative
        `}
      >
        {/* Background Animation */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
        
        {/* Icon */}
        <div className="relative z-10">
          {icon}
        </div>

        {/* Label Tooltip */}
        {label && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: 10 }}
            whileHover={{ opacity: 1, scale: 1, x: 0 }}
            className="absolute right-full mr-3 px-3 py-2 bg-dark-800 text-white text-sm rounded-lg shadow-lg whitespace-nowrap border border-dark-600"
          >
            {label}
            <div className="absolute top-1/2 -right-1 w-2 h-2 bg-dark-800 border-r border-b border-dark-600 transform rotate-[-45deg] translate-y-[-50%]" />
          </motion.div>
        )}
      </motion.button>
    </div>
  );
};

// Enhanced Progress Bar
export const ProgressBar: React.FC<{
  progress: number; // 0-100
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'gradient' | 'striped';
  showLabel?: boolean;
  label?: string;
}> = ({ progress, size = 'md', variant = 'default', showLabel = false, label }) => {
  const sizes = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
  };

  const clampedProgress = Math.max(0, Math.min(100, progress));

  return (
    <div className="w-full">
      {(showLabel || label) && (
        <div className="flex justify-between text-sm text-dark-300 mb-2">
          <span>{label || 'Progress'}</span>
          <span>{Math.round(clampedProgress)}%</span>
        </div>
      )}
      <div className={`w-full bg-dark-700 rounded-full overflow-hidden ${sizes[size]}`}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${clampedProgress}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={`
            h-full rounded-full relative overflow-hidden
            ${variant === 'gradient' 
              ? 'bg-gradient-to-r from-accent-500 to-purple-500' 
              : 'bg-accent-500'
            }
            ${variant === 'striped' ? 'bg-striped' : ''}
          `}
        >
          {variant === 'striped' && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse" />
          )}
        </motion.div>
      </div>
    </div>
  );
};

// Particle Effect Background
export const ParticleBackground: React.FC<{
  particleCount?: number;
  colors?: string[];
}> = ({ particleCount = 20, colors = ['#8B5CF6', '#EC4899', '#F59E0B'] }) => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {Array.from({ length: particleCount }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 rounded-full opacity-30"
          style={{
            backgroundColor: colors[Math.floor(Math.random() * colors.length)],
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -20, 0],
            x: [0, Math.random() > 0.5 ? 10 : -10, 0],
            opacity: [0.3, 0.8, 0.3],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            delay: Math.random() * 2,
          }}
        />
      ))}
    </div>
  );
};

export default {
  EnhancedLoader,
  ActivityCardSkeleton,
  ScheduleSkeleton,
  PageTransition,
  FloatingActionButton,
  ProgressBar,
  ParticleBackground,
};
