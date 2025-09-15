import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Coffee, 
  Mountain, 
  Users, 
  Heart, 
  Briefcase, 
  PartyPopper, 
  Sparkles,
  Dumbbell,
  Palette
} from 'lucide-react';
import { PlanTheme } from '../types';

interface VisualTheme {
  id: PlanTheme;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  gradient: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
  };
  mood: string[];
  emoji: string;
}

const visualThemes: VisualTheme[] = [
  {
    id: 'lazy',
    name: 'Lazy Weekend',
    description: 'Relax, unwind, and take it slow',
    icon: Coffee,
    gradient: 'from-blue-400 via-purple-500 to-pink-500',
    colors: {
      primary: 'text-blue-400',
      secondary: 'text-purple-400',
      accent: 'text-pink-400',
      background: 'bg-gradient-to-br from-blue-500/10 to-purple-500/10'
    },
    mood: ['peaceful', 'relaxed', 'calm'],
    emoji: '☕'
  },
  {
    id: 'adventurous',
    name: 'Adventure Time',
    description: 'Explore, discover, and seek thrills',
    icon: Mountain,
    gradient: 'from-orange-400 via-red-500 to-pink-500',
    colors: {
      primary: 'text-orange-400',
      secondary: 'text-red-400',
      accent: 'text-pink-400',
      background: 'bg-gradient-to-br from-orange-500/10 to-red-500/10'
    },
    mood: ['adventurous', 'excited', 'energetic'],
    emoji: '🏔️'
  },
  {
    id: 'family',
    name: 'Family Fun',
    description: 'Quality time with loved ones',
    icon: Users,
    gradient: 'from-green-400 via-blue-500 to-purple-500',
    colors: {
      primary: 'text-green-400',
      secondary: 'text-blue-400',
      accent: 'text-purple-400',
      background: 'bg-gradient-to-br from-green-500/10 to-blue-500/10'
    },
    mood: ['social', 'happy', 'peaceful'],
    emoji: '👨‍👩‍👧‍👦'
  },
  {
    id: 'romantic',
    name: 'Romantic Getaway',
    description: 'Intimate moments and special experiences',
    icon: Heart,
    gradient: 'from-pink-400 via-red-500 to-purple-500',
    colors: {
      primary: 'text-pink-400',
      secondary: 'text-red-400',
      accent: 'text-purple-400',
      background: 'bg-gradient-to-br from-pink-500/10 to-red-500/10'
    },
    mood: ['romantic', 'peaceful', 'happy'],
    emoji: '💕'
  },
  {
    id: 'productive',
    name: 'Productive Weekend',
    description: 'Get things done and feel accomplished',
    icon: Briefcase,
    gradient: 'from-indigo-400 via-blue-500 to-cyan-500',
    colors: {
      primary: 'text-indigo-400',
      secondary: 'text-blue-400',
      accent: 'text-cyan-400',
      background: 'bg-gradient-to-br from-indigo-500/10 to-blue-500/10'
    },
    mood: ['focused', 'motivated', 'energetic'],
    emoji: '💼'
  },
  {
    id: 'social',
    name: 'Social Butterfly',
    description: 'Connect with friends and meet new people',
    icon: PartyPopper,
    gradient: 'from-yellow-400 via-orange-500 to-red-500',
    colors: {
      primary: 'text-yellow-400',
      secondary: 'text-orange-400',
      accent: 'text-red-400',
      background: 'bg-gradient-to-br from-yellow-500/10 to-orange-500/10'
    },
    mood: ['social', 'excited', 'happy'],
    emoji: '🎉'
  },
  {
    id: 'wellness',
    name: 'Wellness Focus',
    description: 'Mind, body, and soul rejuvenation',
    icon: Sparkles,
    gradient: 'from-emerald-400 via-teal-500 to-cyan-500',
    colors: {
      primary: 'text-emerald-400',
      secondary: 'text-teal-400',
      accent: 'text-cyan-400',
      background: 'bg-gradient-to-br from-emerald-500/10 to-teal-500/10'
    },
    mood: ['peaceful', 'focused', 'calm'],
    emoji: '🧘'
  },
  {
    id: 'cultural',
    name: 'Cultural Explorer',
    description: 'Arts, history, and cultural experiences',
    icon: Palette,
    gradient: 'from-violet-400 via-purple-500 to-indigo-500',
    colors: {
      primary: 'text-violet-400',
      secondary: 'text-purple-400',
      accent: 'text-indigo-400',
      background: 'bg-gradient-to-br from-violet-500/10 to-purple-500/10'
    },
    mood: ['curious', 'focused', 'inspired'],
    emoji: '🎭'
  },
  {
    id: 'fitness',
    name: 'Fitness Focus',
    description: 'Active lifestyle and physical challenges',
    icon: Dumbbell,
    gradient: 'from-red-400 via-orange-500 to-yellow-500',
    colors: {
      primary: 'text-red-400',
      secondary: 'text-orange-400',
      accent: 'text-yellow-400',
      background: 'bg-gradient-to-br from-red-500/10 to-orange-500/10'
    },
    mood: ['energetic', 'motivated', 'strong'],
    emoji: '💪'
  },
  {
    id: 'creative',
    name: 'Creative Expression',
    description: 'Artistic pursuits and creative projects',
    icon: Palette,
    gradient: 'from-fuchsia-400 via-pink-500 to-rose-500',
    colors: {
      primary: 'text-fuchsia-400',
      secondary: 'text-pink-400',
      accent: 'text-rose-400',
      background: 'bg-gradient-to-br from-fuchsia-500/10 to-pink-500/10'
    },
    mood: ['creative', 'inspired', 'expressive'],
    emoji: '🎨'
  }
];

interface EnhancedThemeSelectorProps {
  currentTheme: PlanTheme;
  onThemeChange: (theme: PlanTheme) => void;
  size?: 'sm' | 'md' | 'lg';
}

export const EnhancedThemeSelector: React.FC<EnhancedThemeSelectorProps> = ({
  currentTheme,
  onThemeChange,
  size = 'md'
}) => {
  const sizeClasses = {
    sm: {
      container: 'grid-cols-2 gap-3',
      card: 'p-3 w-full max-w-[180px] min-h-[160px]',
      text: 'text-xs',
      description: 'text-xs',
      icon: 'w-3.5 h-3.5'
    },
    md: {
      container: 'grid-cols-2 xl:grid-cols-3 gap-3',
      card: 'p-3 w-full min-h-[150px]',
      text: 'text-sm',
      description: 'text-xs',
      icon: 'w-4 h-4'
    },
    lg: {
      container: 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4',
      card: 'p-4 w-full min-h-[180px]',
      text: 'text-base',
      description: 'text-sm',
      icon: 'w-5 h-5'
    }
  };

  const classes = sizeClasses[size];

  return (
    <div className={`grid ${classes.container} w-full`}>
      <AnimatePresence>
        {visualThemes.map((theme) => {
          const isSelected = currentTheme === theme.id;
          const IconComponent = theme.icon;

          return (
            <motion.button
              key={theme.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onThemeChange(theme.id)}
              className={`
                ${classes.card} rounded-xl border-2 transition-all duration-300 text-left
                ${isSelected 
                  ? 'border-gray-500 bg-gray-700/50 shadow-lg shadow-gray-500/20' 
                  : `border-transparent ${theme.colors.background} hover:border-opacity-50 hover:shadow-lg`
                }
                group relative overflow-hidden backdrop-blur-sm
              `}
            >
              {/* Background Gradient */}
              <div className={`
                absolute inset-0 bg-gradient-to-br ${theme.gradient} transition-opacity duration-300
                ${isSelected ? 'opacity-0' : 'opacity-15 group-hover:opacity-20'}
              `} />

              {/* Content */}
              <div className="relative z-10 h-full flex flex-col">
                {/* Header */}
                <div className="flex items-center gap-2 mb-2">
                  <div className={`
                    p-1.5 rounded-lg transition-all duration-300 flex-shrink-0
                    ${isSelected ? 'bg-gray-600' : theme.colors.background}
                  `}>
                    <IconComponent className={`
                      ${classes.icon} transition-colors duration-300
                      ${isSelected ? 'text-gray-300' : `${theme.colors.primary} group-hover:scale-110`}
                    `} />
                  </div>
                  <div className="flex-1 min-w-0 overflow-hidden">
                    <h3 className={`
                      font-semibold transition-colors duration-300 ${classes.text} leading-tight truncate
                      ${isSelected ? 'text-gray-300' : `text-white group-hover:${theme.colors.primary}`}
                    `}>
                      {theme.name}
                    </h3>
                  </div>
                  <div className="text-lg flex-shrink-0">{theme.emoji}</div>
                </div>

                {/* Description */}
                <p className={`
                  transition-colors duration-300 ${classes.description} mb-2 leading-tight flex-1 overflow-hidden
                  ${isSelected ? 'text-gray-400' : `${theme.colors.secondary} group-hover:text-white`}
                `}>
                  {theme.description}
                </p>

                {/* Mood Tags */}
                <div className="flex flex-wrap gap-1 mt-auto">
                  {theme.mood.slice(0, 3).map((mood, index) => (
                    <span
                      key={index}
                      className={`
                        px-2 py-0.5 rounded-full text-xs font-medium transition-all duration-300 truncate
                        ${isSelected 
                          ? 'text-gray-300 bg-gray-600/50' 
                          : `${theme.colors.primary} bg-current/20 group-hover:bg-current/30 border border-current/30`
                        }
                      `}
                    >
                      {mood}
                    </span>
                  ))}
                </div>

                {/* Selection Indicator */}
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-2 right-2 w-6 h-6 bg-accent-500 rounded-full flex items-center justify-center"
                  >
                    <span className="text-white text-xs">✓</span>
                  </motion.div>
                )}
              </div>

              {/* Shimmer Effect */}
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

// Theme Preview Component
export const ThemePreview: React.FC<{ theme: PlanTheme }> = ({ theme }) => {
  const visualTheme = visualThemes.find(t => t.id === theme) || visualThemes[0];
  const IconComponent = visualTheme.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`
        p-6 rounded-xl border border-accent-500/30 ${visualTheme.colors.background}
        relative overflow-hidden
      `}
    >
      {/* Background Gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${visualTheme.gradient} opacity-10`} />

      {/* Content */}
      <div className="relative z-10">
        <div className="flex items-center gap-4 mb-4">
          <div className={`p-3 rounded-lg ${visualTheme.colors.background}`}>
            <IconComponent className={`w-6 h-6 ${visualTheme.colors.primary}`} />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-white">{visualTheme.name}</h3>
            <p className="text-dark-300">{visualTheme.description}</p>
          </div>
          <div className="text-3xl ml-auto">{visualTheme.emoji}</div>
        </div>

        <div className="flex flex-wrap gap-2">
          {visualTheme.mood.map((mood, index) => (
            <span
              key={index}
              className={`
                px-3 py-2 rounded-full text-sm font-bold border-2
                ${visualTheme.colors.primary} bg-current/20 border-current/40
                hover:bg-current/30 transition-all duration-300
              `}
            >
              {mood}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default EnhancedThemeSelector;
