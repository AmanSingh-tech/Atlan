import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { motion } from 'framer-motion';
import { Plus, Clock } from 'lucide-react';

interface DroppableTimeSlotProps {
  timeSlot: string;
  day: 'saturday' | 'sunday';
  isOccupied: boolean;
  children?: React.ReactNode;
}

export const DroppableTimeSlot: React.FC<DroppableTimeSlotProps> = ({
  timeSlot,
  day,
  isOccupied,
  children
}) => {
  const { isOver, setNodeRef } = useDroppable({
    id: `${day}-${timeSlot}`,
    data: {
      type: 'timeslot',
      timeSlot,
      day,
    },
  });

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const isHourMark = timeSlot.endsWith(':00');

  return (
    <motion.div
      ref={setNodeRef}
      className={`
        relative transition-all duration-200 min-h-[60px]
        ${isOccupied ? 'opacity-100' : 'opacity-70'}
        ${isOver && !isOccupied ? 'bg-accent-500/10 border-accent-500/30 border-2 border-dashed rounded-lg' : ''}
      `}
      whileHover={!isOccupied ? { scale: 1.02 } : {}}
    >
      {/* Time Display */}
      {isHourMark && (
        <div className="absolute left-0 top-0 w-20 text-right pr-4">
          <div className="text-white font-medium text-sm">
            {formatTime(timeSlot)}
          </div>
        </div>
      )}

      {/* Timeline Indicator */}
      <div className="absolute left-24 top-1/2 transform -translate-y-1/2">
        <div className={`w-3 h-3 rounded-full ${
          isOccupied ? 'bg-accent-500' : isHourMark ? 'bg-dark-600' : 'bg-dark-700'
        }`} />
        <div className={`absolute top-3 left-1/2 transform -translate-x-1/2 w-0.5 h-12 ${
          isHourMark ? 'bg-dark-600' : 'bg-dark-700'
        }`} />
      </div>

      {/* Content Area */}
      <div className="ml-32 pr-4">
        {children ? (
          children
        ) : (
          <motion.div
            className={`
              min-h-[40px] flex items-center justify-center rounded-lg border-2 border-dashed
              ${isOver ? 'border-accent-500/50 bg-accent-500/5' : 'border-dark-700 hover:border-dark-600'}
              transition-all duration-200
            `}
            whileHover={{ borderColor: 'rgb(var(--accent-400))' }}
          >
            {isOver ? (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex items-center gap-2 text-accent-400"
              >
                <Plus className="w-4 h-4" />
                <span className="text-sm font-medium">Drop activity here</span>
              </motion.div>
            ) : (
              <div className="flex items-center gap-2 text-dark-500 opacity-0 group-hover:opacity-100 transition-opacity">
                <Clock className="w-4 h-4" />
                <span className="text-sm">Available time slot</span>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Drop Indicator */}
      {isOver && !isOccupied && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-gradient-to-r from-accent-500/10 to-transparent rounded-lg pointer-events-none"
        />
      )}
    </motion.div>
  );
};
