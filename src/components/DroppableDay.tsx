import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { motion } from 'framer-motion';
import { Calendar, Plus } from 'lucide-react';
import { ScheduleItem } from '../types';
import { DraggableActivityCard } from './DraggableActivityCard';

interface DroppableDayProps {
  day: 'saturday' | 'sunday';
  activities: ScheduleItem[];
  onRemoveActivity: (itemId: string, day: 'saturday' | 'sunday') => void;
  onClearSchedule: (day: 'saturday' | 'sunday') => void;
  onOptimizeSchedule?: (day: 'saturday' | 'sunday') => void;
  isOptimizing?: boolean;
}

export const DroppableDay: React.FC<DroppableDayProps> = ({
  day,
  activities,
  onRemoveActivity,
  onClearSchedule,
  onOptimizeSchedule,
  isOptimizing = false
}) => {
  const { isOver, setNodeRef } = useDroppable({
    id: day,
    data: {
      type: 'day',
      day,
    },
  });

  const sortedActivities = [...activities].sort((a, b) => {
    const timeA = a.startTime || '00:00';
    const timeB = b.startTime || '00:00';
    return timeA.localeCompare(timeB);
  });

  const calculateTotalDuration = () => {
    return activities.reduce((total, item) => total + item.activity.duration, 0);
  };

  const dayLabel = day === 'saturday' ? '🌅 Saturday' : '🌇 Sunday';

  return (
    <motion.div
      ref={setNodeRef}
      className={`
        professional-card p-6 transition-all duration-200 group
        ${isOver ? 'ring-2 ring-accent-500 bg-accent-500/5' : ''}
        bg-dark-800 border border-dark-600
      `}
      whileHover={{ y: -2 }}
      layout
      style={{ minHeight: '300px' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold text-white flex items-center">
          {dayLabel}
          <span className="ml-2 px-2 py-1 bg-accent-500 text-white text-sm rounded-full">
            {activities.length}
          </span>
        </h3>
        <div className="flex gap-2">
          {onOptimizeSchedule && (
            <button
              onClick={() => onOptimizeSchedule(day)}
              className="professional-btn professional-btn-primary text-sm"
              disabled={activities.length === 0 || isOptimizing}
            >
              {isOptimizing ? '⏳' : '🧠'} Optimize
            </button>
          )}
          <button
            onClick={() => onClearSchedule(day)}
            className="professional-btn professional-btn-secondary text-sm"
            disabled={activities.length === 0}
          >
            🗑️
          </button>
        </div>
      </div>

      {/* Drop Zone / Activities List */}
      <div className="space-y-3 min-h-[200px]">
        {sortedActivities.length > 0 ? (
          <SortableContext items={sortedActivities.map(item => item.id)} strategy={verticalListSortingStrategy}>
            {sortedActivities.map((item) => (
              <DraggableActivityCard
                key={item.id}
                item={item}
                onRemove={() => onRemoveActivity(item.id, day)}
                showTime={true}
                showRemoveButton={true}
                day={day}
              />
            ))}
          </SortableContext>
        ) : (
          <motion.div
            className={`
              border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200
              ${isOver 
                ? 'border-accent-500 bg-accent-500/10 text-accent-400' 
                : 'border-dark-600 text-dark-400 hover:border-dark-500'
              }
            `}
            whileHover={{ scale: 1.02 }}
          >
            <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
            {isOver ? (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="space-y-2"
              >
                <div className="flex items-center justify-center gap-2 text-accent-400">
                  <Plus className="w-5 h-5" />
                  <span className="font-medium">Drop activity here</span>
                </div>
                <p className="text-sm text-accent-300">Add activities to your {day} schedule</p>
              </motion.div>
            ) : (
              <div className="space-y-2">
                <p className="font-medium">No activities planned for {day}</p>
                <p className="text-sm opacity-70">Drag activities here or browse below</p>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Day Statistics */}
      {activities.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-4 bg-dark-700 rounded-lg"
        >
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-dark-300">Total Time:</span>
              <span className="text-white ml-2 font-medium">{calculateTotalDuration()}h</span>
            </div>
            <div>
              <span className="text-dark-300">Activities:</span>
              <span className="text-white ml-2 font-medium">{activities.length}</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Drop Overlay Effect */}
      {isOver && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-gradient-to-br from-accent-500/5 to-transparent rounded-lg pointer-events-none"
        />
      )}
    </motion.div>
  );
};
