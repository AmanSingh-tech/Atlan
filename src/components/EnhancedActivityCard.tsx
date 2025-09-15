import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Heart } from 'lucide-react';
import { Activity } from '../types';
import { 
  ActivityBadge, 
  StarRating, 
  EnergyBar, 
  LocationIndicator, 
  DurationDisplay,
  getCostInfo,
  getMoodInfo,
  getCategoryColors,
  TrendingIndicator
} from './VisualComponents';

interface EnhancedActivityCardProps {
  activity: Activity;
  onAdd?: () => void;
  onRemove?: () => void;
  showAddButton?: boolean;
  showRemoveButton?: boolean;
  showTime?: boolean;
  startTime?: string;
  endTime?: string;
  isTrending?: boolean;
  onRatingChange?: (rating: number) => void;
}

export const EnhancedActivityCard: React.FC<EnhancedActivityCardProps> = ({
  activity,
  onAdd,
  onRemove,
  showAddButton = false,
  showRemoveButton = false,
  showTime = false,
  startTime,
  endTime,
  isTrending = false,
  onRatingChange
}) => {
  const formatTime = (time: string) => {
    try {
      const [hours, minutes] = time.split(':');
      const date = new Date();
      date.setHours(parseInt(hours), parseInt(minutes));
      return date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      });
    } catch {
      return time;
    }
  };

  const categoryColors = getCategoryColors(activity.category);
  const costInfo = getCostInfo(activity.cost);
  const moodInfo = getMoodInfo(activity.mood);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ duration: 0.2 }}
      className={`
        professional-card p-8 relative overflow-hidden group min-h-[320px]
        ${categoryColors.hover} transition-all duration-300
        hover:shadow-xl hover:shadow-${activity.category}-500/20
      `}
    >
      {/* Background Gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${categoryColors.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
      
      {/* Content */}
      <div className="relative z-10">
        {/* Time Display */}
        {showTime && startTime && endTime && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center justify-center gap-2 mb-4 p-3 bg-dark-700/90 backdrop-blur-sm rounded-lg border border-accent-500/20"
          >
            <DurationDisplay duration={activity.duration} size="md" />
            <span className="text-dark-400">•</span>
            <span className="text-white font-medium">
              {formatTime(startTime)} - {formatTime(endTime)}
            </span>
          </motion.div>
        )}
        
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-start gap-5 flex-1">
            {/* Activity Icon with Glow Effect */}
            <div className="relative">
              <div className={`text-5xl ${categoryColors.icon} filter drop-shadow-lg`}>
                {activity.icon}
              </div>
              {isTrending && (
                <div className="absolute -top-1 -right-1">
                  <TrendingIndicator size="sm" />
                </div>
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-start gap-2 mb-3">
                <h3 className="text-xl font-bold text-white line-clamp-2 flex-1">
                  {activity.name}
                </h3>
                {activity.rating && (
                  <div className="flex-shrink-0">
                    <StarRating 
                      rating={activity.rating} 
                      size="md" 
                      interactive={!!onRatingChange}
                      onChange={onRatingChange}
                    />
                  </div>
                )}
              </div>
              
              {/* Category and Location */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <ActivityBadge category={activity.category} size="md" />
                <LocationIndicator isOutdoor={activity.isOutdoor} size="md" />
                {activity.energyLevel && <EnergyBar level={activity.energyLevel} size="md" />}
              </div>
            </div>
          </div>
          
          {/* Action Buttons */}
          {(showAddButton || showRemoveButton) && (
            <div className="flex gap-2 ml-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              {showAddButton && (
                <motion.button 
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onAdd}
                  className="professional-btn professional-btn-primary text-sm p-2.5 shadow-lg"
                  aria-label={`Add ${activity.name} to schedule`}
                >
                  <Plus className="w-4 h-4" />
                </motion.button>
              )}
              {showRemoveButton && (
                <motion.button 
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onRemove}
                  className="professional-btn professional-btn-secondary text-sm p-2.5 shadow-lg hover:bg-red-500/20 hover:text-red-400"
                  aria-label={`Remove ${activity.name} from schedule`}
                >
                  <Trash2 className="w-4 h-4" />
                </motion.button>
              )}
            </div>
          )}
        </div>

        {/* Description */}
        <p className="text-dark-300 text-base mb-6 line-clamp-2 leading-relaxed">
          {activity.description}
        </p>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {/* Duration */}
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-3 p-4 bg-dark-700/50 backdrop-blur-sm rounded-lg border border-dark-600 hover:border-accent-500/30 transition-all"
          >
            <DurationDisplay duration={activity.duration} size="lg" />
          </motion.div>
          
          {/* Cost */}
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className={`
              flex items-center gap-3 p-4 rounded-lg border transition-all
              ${costInfo.bg} border-dark-600 hover:border-accent-500/30
            `}
          >
            <span className="text-xl">{costInfo.icon}</span>
            <div>
              <div className="text-xs text-dark-400">Cost</div>
              <div className={`text-base font-bold ${costInfo.color}`}>
                {costInfo.label}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Mood and Tags */}
        <div className="flex items-center justify-between">
          <div className={`
            flex items-center gap-3 px-4 py-2.5 rounded-full text-base
            ${moodInfo.bg} ${moodInfo.color} border-2 border-current/30
            shadow-lg font-bold
          `}>
            <span className="text-lg">{moodInfo.icon}</span>
            <span className="capitalize font-bold">{activity.mood}</span>
          </div>
          
          {/* Tags */}
          {activity.tags && activity.tags.length > 0 && (
            <div className="flex gap-2">
              {activity.tags.slice(0, 2).map((tag, index) => (
                <span 
                  key={index}
                  className="px-3 py-1.5 bg-dark-600 text-dark-200 text-sm rounded-full font-medium"
                >
                  #{tag}
                </span>
              ))}
              {activity.tags.length > 2 && (
                <span className="px-3 py-1.5 bg-dark-600 text-dark-200 text-sm rounded-full font-medium">
                  +{activity.tags.length - 2}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Favorite Button */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="absolute top-4 right-4 p-2 rounded-full bg-dark-700/50 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-pink-500/20"
        >
          <Heart className="w-4 h-4 text-dark-400 hover:text-pink-400 transition-colors" />
        </motion.button>
      </div>

      {/* Shimmer Effect on Hover */}
      <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
    </motion.div>
  );
};

export default EnhancedActivityCard;
