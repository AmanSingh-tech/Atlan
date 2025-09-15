import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import { GripVertical, Clock, X } from 'lucide-react';
import { ScheduleItem } from '../types';

interface DraggableActivityCardProps {
  item: ScheduleItem;
  onRemove: () => void;
  showTime?: boolean;
  showRemoveButton?: boolean;
  isDragOverlay?: boolean;
  day: 'saturday' | 'sunday';
}

export const DraggableActivityCard: React.FC<DraggableActivityCardProps> = ({
  item,
  onRemove,
  showTime = true,
  showRemoveButton = true,
  isDragOverlay = false,
  day
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: item.id,
    data: {
      type: 'activity',
      item,
      day,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 1000 : 'auto',
  };

  const formatTime = (time: string | undefined) => {
    if (!time) return '00:00 AM';
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      outdoor: 'bg-green-500/20 border-green-500/30 text-green-400',
      indoor: 'bg-blue-500/20 border-blue-500/30 text-blue-400',
      fitness: 'bg-red-500/20 border-red-500/30 text-red-400',
      culture: 'bg-purple-500/20 border-purple-500/30 text-purple-400',
      food: 'bg-orange-500/20 border-orange-500/30 text-orange-400',
      relaxation: 'bg-indigo-500/20 border-indigo-500/30 text-indigo-400',
    };
    return colors[category as keyof typeof colors] || 'bg-dark-700 border-dark-600 text-dark-300';
  };

  const cardContent = (
    <div className={`
      professional-card relative group transition-all duration-200 
      ${isDragging ? 'opacity-50 shadow-2xl scale-105' : 'hover:shadow-lg'}
      ${isDragOverlay ? 'rotate-3 shadow-2xl ring-2 ring-accent-500' : ''}
      cursor-grab active:cursor-grabbing
    `}>
      {/* Drag Handle */}
      <div 
        {...attributes}
        {...listeners}
        className="absolute left-2 top-1/2 transform -translate-y-1/2 text-dark-500 hover:text-accent-400 transition-colors cursor-grab active:cursor-grabbing"
      >
        <GripVertical className="w-4 h-4" />
      </div>

      {/* Remove Button */}
      {showRemoveButton && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity text-dark-400 hover:text-red-400 z-10"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      <div className="pl-8 pr-8 py-4">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          <span className="text-2xl flex-shrink-0">{item.activity.icon}</span>
          <div className="flex-1 min-w-0">
            <h4 className="text-white font-medium text-lg truncate">
              {item.activity.name}
            </h4>
            <p className="text-dark-300 text-sm line-clamp-2 mt-1">
              {item.activity.description}
            </p>
          </div>
        </div>

        {/* Time Information */}
        {showTime && (
          <div className="flex items-center gap-4 mb-3">
            <div className="flex items-center gap-1 text-accent-400 text-sm">
              <Clock className="w-4 h-4" />
              <span>{formatTime(item.startTime)} - {formatTime(item.endTime)}</span>
            </div>
            <div className="text-dark-400 text-sm">
              {item.activity.duration}h duration
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between">
          {/* Category Badge */}
          <span className={`
            px-2 py-1 rounded-full text-xs border font-medium
            ${getCategoryColor(item.activity.category)}
          `}>
            {item.activity.category}
          </span>

          {/* Energy Level - Use energyLevel instead of effort */}
          <div className="flex items-center gap-1">
            {item.activity.energyLevel && (
              <div className={`
                px-2 py-1 rounded text-xs font-medium
                ${item.activity.energyLevel === 'low' ? 'bg-green-500/20 text-green-400' :
                  item.activity.energyLevel === 'moderate' ? 'bg-yellow-500/20 text-yellow-400' :
                  item.activity.energyLevel === 'high' ? 'bg-orange-500/20 text-orange-400' :
                  'bg-red-500/20 text-red-400'}
              `}>
                {item.activity.energyLevel}
              </div>
            )}
          </div>
        </div>

        {/* Special Effects for Drag State */}
        {isDragging && (
          <div className="absolute inset-0 bg-gradient-to-r from-accent-500/20 to-transparent rounded-lg pointer-events-none" />
        )}
      </div>
    </div>
  );

  if (isDragOverlay) {
    return cardContent;
  }

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      layout
      layoutId={item.id}
    >
      {cardContent}
    </motion.div>
  );
};
