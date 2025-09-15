import { 
  MapPin, 
  Heart, 
  Utensils, 
  Trees, 
  Gamepad2, 
  Dumbbell, 
  Users, 
  Palette, 
  GraduationCap, 
  Coffee,
  Star,
  Clock,
  Sun,
  Home,
  Award,
  TrendingUp
} from 'lucide-react';
import { ActivityCategory, CostLevel, EnergyLevel, Mood } from '../types';

// Category Icon Mapping
export const getCategoryIcon = (category: ActivityCategory) => {
  const iconMap = {
    food: Utensils,
    outdoor: Trees,
    entertainment: Gamepad2,
    wellness: Heart,
    social: Users,
    creative: Palette,
    learning: GraduationCap,
    relaxation: Coffee,
    fitness: Dumbbell,
    cultural: Award,
    adventure: MapPin
  };
  
  return iconMap[category] || Gamepad2;
};

// Category Color Schemes
export const getCategoryColors = (category: ActivityCategory) => {
  const colorSchemes = {
    food: {
      bg: 'bg-orange-500/20',
      border: 'border-orange-400/50',
      text: 'text-orange-300',
      icon: 'text-orange-400',
      gradient: 'from-orange-500/30 to-orange-600/10',
      hover: 'hover:bg-orange-500/30'
    },
    outdoor: {
      bg: 'bg-green-500/20',
      border: 'border-green-400/50',
      text: 'text-green-300',
      icon: 'text-green-400',
      gradient: 'from-green-500/30 to-green-600/10',
      hover: 'hover:bg-green-500/30'
    },
    entertainment: {
      bg: 'bg-purple-500/20',
      border: 'border-purple-400/50',
      text: 'text-purple-300',
      icon: 'text-purple-400',
      gradient: 'from-purple-500/30 to-purple-600/10',
      hover: 'hover:bg-purple-500/30'
    },
    wellness: {
      bg: 'bg-pink-500/20',
      border: 'border-pink-400/50',
      text: 'text-pink-300',
      icon: 'text-pink-400',
      gradient: 'from-pink-500/30 to-pink-600/10',
      hover: 'hover:bg-pink-500/30'
    },
    social: {
      bg: 'bg-blue-500/20',
      border: 'border-blue-400/50',
      text: 'text-blue-300',
      icon: 'text-blue-400',
      gradient: 'from-blue-500/30 to-blue-600/10',
      hover: 'hover:bg-blue-500/30'
    },
    creative: {
      bg: 'bg-yellow-500/20',
      border: 'border-yellow-400/50',
      text: 'text-yellow-300',
      icon: 'text-yellow-400',
      gradient: 'from-yellow-500/30 to-yellow-600/10',
      hover: 'hover:bg-yellow-500/30'
    },
    learning: {
      bg: 'bg-indigo-500/20',
      border: 'border-indigo-400/50',
      text: 'text-indigo-300',
      icon: 'text-indigo-400',
      gradient: 'from-indigo-500/30 to-indigo-600/10',
      hover: 'hover:bg-indigo-500/30'
    },
    relaxation: {
      bg: 'bg-teal-500/20',
      border: 'border-teal-400/50',
      text: 'text-teal-300',
      icon: 'text-teal-400',
      gradient: 'from-teal-500/30 to-teal-600/10',
      hover: 'hover:bg-teal-500/30'
    },
    fitness: {
      bg: 'bg-red-500/20',
      border: 'border-red-400/50',
      text: 'text-red-300',
      icon: 'text-red-400',
      gradient: 'from-red-500/30 to-red-600/10',
      hover: 'hover:bg-red-500/30'
    },
    cultural: {
      bg: 'bg-violet-500/20',
      border: 'border-violet-400/50',
      text: 'text-violet-300',
      icon: 'text-violet-400',
      gradient: 'from-violet-500/30 to-violet-600/10',
      hover: 'hover:bg-violet-500/30'
    },
    adventure: {
      bg: 'bg-amber-500/20',
      border: 'border-amber-400/50',
      text: 'text-amber-300',
      icon: 'text-amber-400',
      gradient: 'from-amber-500/30 to-amber-600/10',
      hover: 'hover:bg-amber-500/30'
    }
  };
  
  return colorSchemes[category] || colorSchemes.entertainment;
};

// Cost Level Icons and Colors
export const getCostInfo = (cost: CostLevel) => {
  const costInfo = {
    free: {
      icon: '🆓',
      label: 'Free',
      color: 'text-green-400',
      bg: 'bg-green-500/10'
    },
    low: {
      icon: '💵',
      label: 'Low Cost',
      color: 'text-yellow-400',
      bg: 'bg-yellow-500/10'
    },
    medium: {
      icon: '💰',
      label: 'Medium Cost',
      color: 'text-orange-400',
      bg: 'bg-orange-500/10'
    },
    high: {
      icon: '💎',
      label: 'Premium',
      color: 'text-red-400',
      bg: 'bg-red-500/10'
    }
  };
  
  return costInfo[cost] || costInfo.low;
};

// Energy Level Visualization
export const getEnergyInfo = (energyLevel?: EnergyLevel) => {
  if (!energyLevel) return null;
  
  const energyInfo = {
    low: {
      icon: '🟢',
      label: 'Low Energy',
      color: 'text-green-400',
      bars: 1
    },
    moderate: {
      icon: '🟡',
      label: 'Moderate Energy',
      color: 'text-yellow-400',
      bars: 2
    },
    high: {
      icon: '🟠',
      label: 'High Energy',
      color: 'text-orange-400',
      bars: 3
    },
    'very-high': {
      icon: '🔴',
      label: 'Very High Energy',
      color: 'text-red-400',
      bars: 4
    }
  };
  
  return energyInfo[energyLevel];
};

// Mood Icons and Colors
export const getMoodInfo = (mood: Mood) => {
  const moodInfo = {
    energetic: { icon: '⚡', color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
    relaxed: { icon: '😌', color: 'text-blue-400', bg: 'bg-blue-500/10' },
    happy: { icon: '😊', color: 'text-pink-400', bg: 'bg-pink-500/10' },
    adventurous: { icon: '🗺️', color: 'text-orange-400', bg: 'bg-orange-500/10' },
    peaceful: { icon: '🧘', color: 'text-green-400', bg: 'bg-green-500/10' },
    social: { icon: '👥', color: 'text-purple-400', bg: 'bg-purple-500/10' },
    focused: { icon: '🎯', color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    excited: { icon: '🎉', color: 'text-red-400', bg: 'bg-red-500/10' },
    calm: { icon: '🕯️', color: 'text-teal-400', bg: 'bg-teal-500/10' },
    motivated: { icon: '💪', color: 'text-amber-400', bg: 'bg-amber-500/10' }
  };
  
  return moodInfo[mood] || moodInfo.happy;
};

// Star Rating Component
export const StarRating = ({ rating, size = 'sm', interactive = false, onChange }: {
  rating?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (rating: number) => void;
}) => {
  const stars = Array.from({ length: 5 }, (_, i) => i + 1);
  const sizeClasses = {
    xs: 'w-3 h-3',
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  return (
    <div className="flex items-center gap-1">
      {stars.map((star) => (
        <Star
          key={star}
          className={`
            ${sizeClasses[size]}
            ${star <= (rating || 0) ? 'text-yellow-400 fill-current' : 'text-dark-600'}
            ${interactive ? 'cursor-pointer hover:text-yellow-300 transition-colors' : ''}
          `}
          onClick={interactive && onChange ? () => onChange(star) : undefined}
        />
      ))}
    </div>
  );
};

// Energy Bar Component
export const EnergyBar = ({ level, size = 'sm' }: {
  level?: EnergyLevel;
  size?: 'xs' | 'sm' | 'md';
}) => {
  const energyInfo = getEnergyInfo(level);
  if (!energyInfo) return null;

  const sizeClasses = {
    xs: 'w-1 h-2',
    sm: 'w-1.5 h-3',
    md: 'w-2 h-4'
  };

  return (
    <div className="flex items-end gap-0.5">
      {Array.from({ length: 4 }, (_, i) => (
        <div
          key={i}
          className={`
            ${sizeClasses[size]}
            rounded-sm
            ${i < energyInfo.bars ? energyInfo.color.replace('text-', 'bg-') : 'bg-dark-600'}
          `}
        />
      ))}
    </div>
  );
};

// Location Indicator
export const LocationIndicator = ({ isOutdoor, size = 'sm' }: {
  isOutdoor: boolean;
  size?: 'sm' | 'md' | 'lg';
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const IconComponent = isOutdoor ? Sun : Home;
  const colorClass = isOutdoor ? 'text-green-400' : 'text-blue-400';
  const label = isOutdoor ? 'Outdoor' : 'Indoor';

  return (
    <div className="flex items-center gap-1" title={label}>
      <IconComponent className={`${sizeClasses[size]} ${colorClass}`} />
    </div>
  );
};

// Activity Badge Component
export const ActivityBadge = ({ 
  category, 
  size = 'sm',
  showIcon = true,
  showText = true 
}: {
  category: ActivityCategory;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  showText?: boolean;
}) => {
  const colors = getCategoryColors(category);
  const IconComponent = getCategoryIcon(category);
  
  const sizeClasses = {
    xs: { text: 'text-xs', padding: 'px-1.5 py-0.5', icon: 'w-3 h-3' },
    sm: { text: 'text-xs', padding: 'px-2 py-1', icon: 'w-3.5 h-3.5' },
    md: { text: 'text-sm', padding: 'px-3 py-1.5', icon: 'w-4 h-4' },
    lg: { text: 'text-base', padding: 'px-4 py-2', icon: 'w-5 h-5' }
  };

  const classes = sizeClasses[size];

  return (
    <div className={`
      inline-flex items-center gap-1.5 rounded-full border font-semibold transition-colors
      ${colors.bg} ${colors.border} ${colors.text} ${colors.hover} ${classes.padding} ${classes.text}
      shadow-lg shadow-${category}-500/10
    `}>
      {showIcon && <IconComponent className={`${classes.icon} ${colors.icon}`} />}
      {showText && <span className="capitalize font-bold">{category}</span>}
    </div>
  );
};

// Duration Display Component
export const DurationDisplay = ({ duration, size = 'sm' }: {
  duration: number;
  size?: 'sm' | 'md' | 'lg';
}) => {
  const sizeClasses = {
    sm: { text: 'text-xs', icon: 'w-3.5 h-3.5' },
    md: { text: 'text-sm', icon: 'w-4 h-4' },
    lg: { text: 'text-base', icon: 'w-5 h-5' }
  };

  const classes = sizeClasses[size];

  return (
    <div className={`flex items-center gap-2 text-accent-400 font-semibold ${classes.text}`}>
      <Clock className={`${classes.icon}`} />
      <span>{duration}h</span>
    </div>
  );
};

// Trending Indicator for Popular Activities
export const TrendingIndicator = ({ size = 'sm' }: {
  size?: 'sm' | 'md' | 'lg';
}) => {
  const sizeClasses = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  };

  return (
    <div className="flex items-center gap-1 text-orange-400" title="Trending Activity">
      <TrendingUp className={`${sizeClasses[size]} animate-pulse`} />
    </div>
  );
};
