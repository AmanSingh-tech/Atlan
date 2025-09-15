import { Activity } from '../types';
import { getActivityCategoryColor, getMoodColor } from '../utils';

interface ActivityCardProps {
  activity: Activity;
  onAdd?: () => void;
  onRemove?: () => void;
  showAddButton?: boolean;
  showRemoveButton?: boolean;
  showTime?: boolean;
  startTime?: string;
  endTime?: string;
}

export const ActivityCard = ({
  activity,
  onAdd,
  onRemove,
  showAddButton = false,
  showRemoveButton = false,
  showTime = false,
  startTime,
  endTime
}: ActivityCardProps) => {
  const categoryColor = getActivityCategoryColor(activity.category);
  const moodColor = getMoodColor(activity.mood);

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

  const getCostIcon = (cost: string) => {
    const icons: Record<string, string> = {
      free: '🆓',
      low: '💰',
      medium: '💰💰',
      high: '💰💰💰'
    };
    return icons[cost] || '💰';
  };

  return (
    <div className="neon-card p-6 group magnetic-hover interactive-scale reveal-on-scroll" 
         style={{ animationDelay: '0.1s' }}>
      {/* Time Display */}
      {showTime && startTime && endTime && (
        <div className="glass-card p-3 mb-4 text-center parallax-element">
          <div className="text-lg font-bold text-white flex items-center justify-center gap-2">
            <span className="floating-element">⏰</span>
            {formatTime(startTime)} - {formatTime(endTime)}
          </div>
          <div className="text-sm text-white/70">Duration: {activity.duration}h</div>
        </div>
      )}
      
      {/* Header with Icon and Title */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-4xl floating-element">{activity.icon}</span>
          <div>
            <h3 className="text-xl font-bold text-white group-hover:text-gradient transition-all duration-500">
              {activity.name}
            </h3>
            <div className="flex flex-wrap gap-2 mt-2">
              <span 
                className="px-3 py-1 rounded-full text-xs font-bold text-white shadow-lg interactive-scale"
                style={{ backgroundColor: categoryColor }}
              >
                {activity.category}
              </span>
              <span 
                className="px-3 py-1 rounded-full text-xs font-bold text-white shadow-lg interactive-scale"
                style={{ backgroundColor: moodColor }}
              >
                {activity.mood}
              </span>
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        {(showAddButton || showRemoveButton) && (
          <div className="flex gap-2">
            {showAddButton && (
              <button 
                onClick={onAdd}
                className="btn btn-primary btn-sm group/btn interactive-scale"
                aria-label={`Add ${activity.name} to schedule`}
              >
                <span className="mr-1 group-hover/btn:scale-110 transition-transform duration-200 floating-element">➕</span>
                Add
              </button>
            )}
            {showRemoveButton && (
              <button 
                onClick={onRemove}
                className="btn btn-danger btn-sm group/btn interactive-scale"
                aria-label={`Remove ${activity.name} from schedule`}
              >
                <span className="mr-1 group-hover/btn:scale-110 transition-transform duration-200 floating-element">🗑️</span>
                Remove
              </button>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="space-y-4">
        <p className="text-white/80 text-sm leading-relaxed">{activity.description}</p>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="glass-card p-3 text-center interactive-scale">
            <div className="text-lg mb-1 floating-element">⏱️</div>
            <div className="text-xs text-white/70">Duration</div>
            <div className="text-sm font-bold text-white">{activity.duration}h</div>
          </div>
          <div className="glass-card p-3 text-center interactive-scale">
            <div className="text-lg mb-1 floating-element">{getCostIcon(activity.cost)}</div>
            <div className="text-xs text-white/70">Cost</div>
            <div className="text-sm font-bold text-white capitalize">{activity.cost}</div>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          {activity.isOutdoor && (
            <div className="bg-gradient-to-r from-green-500/80 to-emerald-500/80 px-3 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-2 interactive-scale">
              <span className="floating-element">🌤️</span>
              <span>Outdoor</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActivityCard;
