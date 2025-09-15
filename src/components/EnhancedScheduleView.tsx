import React, { useState, useMemo } from 'react';
import { DndContext, DragEndEvent, DragOverEvent, DragStartEvent, useSensor, useSensors, PointerSensor, KeyboardSensor } from '@dnd-kit/core';
import { SortableContext, arrayMove, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock } from 'lucide-react';
import { DroppableDay } from './DroppableDay';
import { DroppableTimeSlot } from './DroppableTimeSlot';
import { DraggableActivityCard } from './DraggableActivityCard';
import { ScheduleItem, Activity } from '../types';

interface EnhancedScheduleViewProps {
  saturday: ScheduleItem[];
  sunday: ScheduleItem[];
  onRemoveActivity: (activityId: string, day: 'saturday' | 'sunday') => void;
  onUpdateTime?: (activityId: string, day: 'saturday' | 'sunday', newTime: string) => void;
  onReorderActivities?: (day: 'saturday' | 'sunday', reorderedActivities: ScheduleItem[]) => void;
  onMoveActivityBetweenDays?: (activityId: string, fromDay: 'saturday' | 'sunday', toDay: 'saturday' | 'sunday') => void;
  onAddNewActivity?: (day: 'saturday' | 'sunday', activity?: Activity, startTime?: string) => void;
  onClearSchedule?: (day: 'saturday' | 'sunday') => void;
  onOptimizeSchedule?: (day: 'saturday' | 'sunday', activities: ScheduleItem[]) => void;
  isOptimizing?: boolean;
  viewMode?: 'timeline' | 'grid' | 'calendar';
  disableInternalDnd?: boolean; // New prop to disable internal DndContext
}

export const EnhancedScheduleView: React.FC<EnhancedScheduleViewProps> = ({
  saturday,
  sunday,
  onRemoveActivity,
  onUpdateTime,
  onReorderActivities,
  onMoveActivityBetweenDays,
  onAddNewActivity,
  onClearSchedule,
  onOptimizeSchedule,
  isOptimizing = false,
  viewMode = 'timeline',
  disableInternalDnd = false
}) => {
  // Always call hooks first, before any early returns
  const [draggedItem, setDraggedItem] = useState<ScheduleItem | null>(null);
  const [activeDay, setActiveDay] = useState<'saturday' | 'sunday'>('saturday');

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: (event, { context: { active, droppableRects, droppableContainers, collisionRect } }) => {
        // Custom keyboard handling if needed
        return { x: 0, y: 0 };
      },
    })
  );

  const sortedSaturday = useMemo(() => {
    return [...saturday].sort((a, b) => {
      const timeA = a.startTime ? parseInt(a.startTime.split(':')[0]) : 0;
      const timeB = b.startTime ? parseInt(b.startTime.split(':')[0]) : 0;
      return timeA - timeB;
    });
  }, [saturday]);

  const sortedSunday = useMemo(() => {
    return [...sunday].sort((a, b) => {
      const timeA = a.startTime ? parseInt(a.startTime.split(':')[0]) : 0;
      const timeB = b.startTime ? parseInt(b.startTime.split(':')[0]) : 0;
      return timeA - timeB;
    });
  }, [sunday]);

  const getActivityAtTime = (activities: ScheduleItem[], timeSlot: number): ScheduleItem | null => {
    return activities.find(activity => {
      const activityTime = activity.startTime ? parseInt(activity.startTime.split(':')[0]) : 0;
      return activityTime === timeSlot;
    }) || null;
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const draggedActivity = [...sortedSaturday, ...sortedSunday].find(
      (item) => item.id === active.id
    );
    if (draggedActivity) {
      setDraggedItem(draggedActivity);
    }
  };

  const handleDragOver = (_event: DragOverEvent) => {
    // Handle drag over logic if needed
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setDraggedItem(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Check if this is a new activity being dragged from the browser
    const activeData = active.data.current;
    if (activeData?.type === 'new-activity') {
      // Handle new activity drop
      const newActivity = activeData.activity;
      
      // Handle dropping on a day container
      if (overId === 'saturday' || overId === 'sunday') {
        if (onAddNewActivity) {
          onAddNewActivity(overId, newActivity);
        }
        return;
      }

      // Handle dropping on a time slot
      if (overId.includes('-')) {
        const [targetDay, targetTime] = overId.split('-');
        if (targetDay === 'saturday' || targetDay === 'sunday') {
          // Add the activity with a specific time
          if (onAddNewActivity) {
            onAddNewActivity(targetDay, newActivity, `${targetTime}:00`);
          }
          return;
        }
      }
      
      return; // New activity handling complete
    }

    // Existing logic for moving activities within the schedule
    const activeItem = [...sortedSaturday, ...sortedSunday].find(item => item.id === activeId);
    if (!activeItem) return;

    const activeDay = sortedSaturday.find(item => item.id === activeId) ? 'saturday' : 'sunday';

    // Handle dropping on a day container
    if (overId === 'saturday' || overId === 'sunday') {
      if (activeDay !== overId && onMoveActivityBetweenDays) {
        onMoveActivityBetweenDays(activeId, activeDay, overId);
      }
      return;
    }

    // Handle dropping on a time slot
    if (overId.includes('-')) {
      const [targetDay, targetTime] = overId.split('-');
      if (onUpdateTime && (targetDay === 'saturday' || targetDay === 'sunday')) {
        onUpdateTime(activeId, targetDay, `${targetTime}:00`);
      }
      return;
    }

    // Handle reordering within the same day
    const overItem = [...sortedSaturday, ...sortedSunday].find(item => item.id === overId);
    if (overItem) {
      const overDay = sortedSaturday.find(item => item.id === overId) ? 'saturday' : 'sunday';
      
      if (activeDay === overDay && onReorderActivities) {
        const items = activeDay === 'saturday' ? sortedSaturday : sortedSunday;
        const activeIndex = items.findIndex(item => item.id === activeId);
        const overIndex = items.findIndex(item => item.id === overId);
        
        if (activeIndex !== overIndex) {
          const reorderedItems = arrayMove(items, activeIndex, overIndex);
          onReorderActivities(activeDay, reorderedItems);
        }
      } else if (activeDay !== overDay && onMoveActivityBetweenDays) {
        onMoveActivityBetweenDays(activeId, activeDay, overDay);
      }
    }
  };

  const renderTimelineView = () => {
    const timeSlots = Array.from({ length: 24 }, (_, i) => i);
    const currentSchedule = activeDay === 'saturday' ? sortedSaturday : sortedSunday;

    return (
      <div className="space-y-6">
        {/* Day Selector */}
        <div className="flex justify-center">
          <div className="flex bg-dark-700 rounded-lg p-1">
            <button
              onClick={() => setActiveDay('saturday')}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
                activeDay === 'saturday'
                  ? 'bg-accent-500 text-white shadow-lg'
                  : 'text-dark-300 hover:text-white hover:bg-dark-600'
              }`}
            >
              Saturday ({sortedSaturday.length})
            </button>
            <button
              onClick={() => setActiveDay('sunday')}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
                activeDay === 'sunday'
                  ? 'bg-purple-500 text-white shadow-lg'
                  : 'text-dark-300 hover:text-white hover:bg-dark-600'
              }`}
            >
              Sunday ({sortedSunday.length})
            </button>
          </div>
        </div>

        {/* Timeline */}
        <div className="professional-card p-6">
          <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
            <Clock className="w-5 h-5 mr-2 text-accent-400" />
            {activeDay === 'saturday' ? 'Saturday' : 'Sunday'} Timeline
          </h4>
          
          <SortableContext items={currentSchedule.map(item => item.id)} strategy={verticalListSortingStrategy}>
            {timeSlots.map((timeSlot) => {
              const activity = getActivityAtTime(currentSchedule, timeSlot);
              
              return (
                <DroppableTimeSlot
                  key={`${activeDay}-${timeSlot}`}
                  timeSlot={timeSlot.toString()}
                  day={activeDay}
                  isOccupied={!!activity}
                >
                  {activity && (
                    <DraggableActivityCard
                      item={activity}
                      onRemove={() => onRemoveActivity(activity.id, activeDay)}
                      showTime={true}
                      showRemoveButton={true}
                      day={activeDay}
                    />
                  )}
                </DroppableTimeSlot>
              );
            })}
          </SortableContext>
        </div>
      </div>
    );
  };

  const renderGridView = () => {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[400px]">
        <DroppableDay
          day="saturday"
          activities={sortedSaturday}
          onRemoveActivity={onRemoveActivity}
          onClearSchedule={onClearSchedule || (() => {})}
          onOptimizeSchedule={onOptimizeSchedule ? (day) => onOptimizeSchedule(day, day === 'saturday' ? sortedSaturday : sortedSunday) : undefined}
          isOptimizing={isOptimizing}
        />
        <DroppableDay
          day="sunday"
          activities={sortedSunday}
          onRemoveActivity={onRemoveActivity}
          onClearSchedule={onClearSchedule || (() => {})}
          onOptimizeSchedule={onOptimizeSchedule ? (day) => onOptimizeSchedule(day, day === 'saturday' ? sortedSaturday : sortedSunday) : undefined}
          isOptimizing={isOptimizing}
        />
      </div>
    );
  };

  const renderCalendarView = () => {
    return (
      <div className="space-y-6">
        <div className="text-white text-center text-xl font-bold mb-6">
          📅 Calendar View
        </div>
        
        {/* Weekend Days Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Saturday Column */}
          <div className="professional-card p-6">
            <h4 className="text-lg font-semibold text-white mb-4 flex items-center">
              🌅 Saturday
              <span className="ml-2 px-2 py-1 bg-accent-500 text-white text-sm rounded-full">
                {sortedSaturday.length}
              </span>
            </h4>
            <div className="space-y-2">
              {sortedSaturday.length > 0 ? (
                sortedSaturday.map((activity) => (
                  <div key={activity.id} className="bg-dark-700 p-3 rounded-lg">
                    <div className="text-white font-medium">{activity.activity.name}</div>
                    <div className="text-dark-300 text-sm">
                      {activity.startTime || '00:00'} - {activity.endTime || '01:00'}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-dark-400 text-center py-4">No activities planned</div>
              )}
            </div>
          </div>

          {/* Sunday Column */}
          <div className="professional-card p-6">
            <h4 className="text-lg font-semibold text-white mb-4 flex items-center">
              🌇 Sunday
              <span className="ml-2 px-2 py-1 bg-purple-500 text-white text-sm rounded-full">
                {sortedSunday.length}
              </span>
            </h4>
            <div className="space-y-2">
              {sortedSunday.length > 0 ? (
                sortedSunday.map((activity) => (
                  <div key={activity.id} className="bg-dark-700 p-3 rounded-lg">
                    <div className="text-white font-medium">{activity.activity.name}</div>
                    <div className="text-dark-300 text-sm">
                      {activity.startTime || '00:00'} - {activity.endTime || '01:00'}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-dark-400 text-center py-4">No activities planned</div>
              )}
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="professional-card p-4 text-center">
            <div className="text-2xl font-bold text-white">{sortedSaturday.length + sortedSunday.length}</div>
            <div className="text-dark-300 text-sm">Total Activities</div>
          </div>
          <div className="professional-card p-4 text-center">
            <div className="text-2xl font-bold text-accent-400">{sortedSaturday.length}</div>
            <div className="text-dark-300 text-sm">Saturday</div>
          </div>
          <div className="professional-card p-4 text-center">
            <div className="text-2xl font-bold text-purple-400">{sortedSunday.length}</div>
            <div className="text-dark-300 text-sm">Sunday</div>
          </div>
        </div>
      </div>
    );
  };

  const scheduleContent = (
    <div className="space-y-6">
      <AnimatePresence mode="wait">
        {viewMode === 'timeline' && (
          <motion.div
            key="timeline"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {renderTimelineView()}
          </motion.div>
        )}
        {viewMode === 'grid' && (
          <motion.div
            key="grid"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {renderGridView()}
          </motion.div>
        )}
        {viewMode === 'calendar' && (
          <motion.div
            key="calendar"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {renderCalendarView()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  // If disableInternalDnd is true, don't wrap with DndContext
  if (disableInternalDnd) {
    return scheduleContent;
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      {scheduleContent}
    </DndContext>
  );
};

export default EnhancedScheduleView;
