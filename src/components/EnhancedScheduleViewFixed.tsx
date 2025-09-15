import React, { useState, useMemo } from 'react';
import { DndContext, DragEndEvent, DragOverEvent, DragStartEvent, useSensor, useSensors, PointerSensor, KeyboardSensor } from '@dnd-kit/core';
import { SortableContext, arrayMove, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, Grid, Sparkles, BarChart3 } from 'lucide-react';
import { DroppableDay } from './DroppableDay';
import { DroppableTimeSlot } from './DroppableTimeSlot';
import { DraggableActivityCard } from './DraggableActivityCard';
import { ScheduleItem } from '../types';

interface EnhancedScheduleViewProps {
  saturday: ScheduleItem[];
  sunday: ScheduleItem[];
  onRemoveActivity: (activityId: string, day: 'saturday' | 'sunday') => void;
  onUpdateTime?: (activityId: string, day: 'saturday' | 'sunday', newTime: string) => void;
  onReorderActivities?: (day: 'saturday' | 'sunday', reorderedActivities: ScheduleItem[]) => void;
  onMoveActivityBetweenDays?: (activityId: string, fromDay: 'saturday' | 'sunday', toDay: 'saturday' | 'sunday') => void;
  onAddNewActivity?: (day: 'saturday' | 'sunday') => void;
  onClearSchedule?: (day: 'saturday' | 'sunday') => void;
  onOptimizeSchedule?: (day: 'saturday' | 'sunday', activities: ScheduleItem[]) => void;
  isOptimizing?: boolean;
  viewMode?: 'timeline' | 'grid' | 'calendar';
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
  viewMode = 'timeline'
}) => {
  const [activeView, setActiveView] = useState<'timeline' | 'grid' | 'calendar'>(viewMode);
  const [draggedItem, setDraggedItem] = useState<ScheduleItem | null>(null);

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
      const timeA = a.time ? parseInt(a.time.split(':')[0]) : 0;
      const timeB = b.time ? parseInt(b.time.split(':')[0]) : 0;
      return timeA - timeB;
    });
  }, [saturday]);

  const sortedSunday = useMemo(() => {
    return [...sunday].sort((a, b) => {
      const timeA = a.time ? parseInt(a.time.split(':')[0]) : 0;
      const timeB = b.time ? parseInt(b.time.split(':')[0]) : 0;
      return timeA - timeB;
    });
  }, [sunday]);

  const getActivityAtTime = (activities: ScheduleItem[], timeSlot: number): ScheduleItem | null => {
    return activities.find(activity => {
      const activityTime = activity.time ? parseInt(activity.time.split(':')[0]) : 0;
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

    // Find the dragged item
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
    const [activeDay, setActiveDay] = useState<'saturday' | 'sunday'>('saturday');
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
                  timeSlot={timeSlot}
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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DroppableDay
          day="saturday"
          activities={sortedSaturday}
          onRemoveActivity={onRemoveActivity}
          onClearSchedule={onClearSchedule}
          onOptimizeSchedule={onOptimizeSchedule}
          isOptimizing={isOptimizing}
        />
        <DroppableDay
          day="sunday"
          activities={sortedSunday}
          onRemoveActivity={onRemoveActivity}
          onClearSchedule={onClearSchedule}
          onOptimizeSchedule={onOptimizeSchedule}
          isOptimizing={isOptimizing}
        />
      </div>
    );
  };

  const renderCalendarView = () => {
    const currentDate = new Date();
    const currentWeekend = {
      saturday: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + (6 - currentDate.getDay())),
      sunday: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + (7 - currentDate.getDay()))
    };

    return (
      <div className="space-y-6">
        {/* Calendar Header */}
        <div className="professional-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-white flex items-center">
              <Calendar className="w-6 h-6 mr-2 text-accent-400" />
              Weekend Calendar View
            </h3>
            <div className="text-dark-300 text-sm">
              {currentWeekend.saturday.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })} - {currentWeekend.sunday.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
            </div>
          </div>
          
          {/* Enhanced Calendar Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Saturday Column */}
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-accent-500/20 to-accent-600/20 rounded-lg border border-accent-500/30">
                <h4 className="text-lg font-semibold text-white flex items-center">
                  <Calendar className="w-5 h-5 mr-2 text-accent-400" />
                  Saturday
                </h4>
                <span className="text-accent-300 text-sm">
                  {currentWeekend.saturday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              </div>
              
              <DroppableDay
                day="saturday"
                activities={sortedSaturday}
                onRemoveActivity={onRemoveActivity}
                onClearSchedule={onClearSchedule}
                onOptimizeSchedule={onOptimizeSchedule}
                isOptimizing={isOptimizing}
              />
            </div>

            {/* Sunday Column */}
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-500/20 to-purple-600/20 rounded-lg border border-purple-500/30">
                <h4 className="text-lg font-semibold text-white flex items-center">
                  <Calendar className="w-5 h-5 mr-2 text-purple-400" />
                  Sunday
                </h4>
                <span className="text-purple-300 text-sm">
                  {currentWeekend.sunday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              </div>
              
              <DroppableDay
                day="sunday"
                activities={sortedSunday}
                onRemoveActivity={onRemoveActivity}
                onClearSchedule={onClearSchedule}
                onOptimizeSchedule={onOptimizeSchedule}
                isOptimizing={isOptimizing}
              />
            </div>
          </div>
        </div>

        {/* Enhanced Weekend Overview */}
        <div className="professional-card p-6">
          <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
            <Sparkles className="w-5 h-5 mr-2 text-accent-400" />
            Weekend Overview
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Activity Statistics */}
            <div className="space-y-4">
              <h5 className="text-md font-medium text-white">Activity Stats</h5>
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-3 bg-dark-700 rounded-lg">
                  <div className="text-2xl text-accent-400 mb-1">📅</div>
                  <div className="text-sm text-dark-300">Saturday</div>
                  <div className="text-lg font-semibold text-white">{sortedSaturday.length}</div>
                </div>
                <div className="text-center p-3 bg-dark-700 rounded-lg">
                  <div className="text-2xl text-purple-400 mb-1">📅</div>
                  <div className="text-sm text-dark-300">Sunday</div>
                  <div className="text-lg font-semibold text-white">{sortedSunday.length}</div>
                </div>
              </div>
            </div>

            {/* Time Distribution */}
            <div className="space-y-4">
              <h5 className="text-md font-medium text-white">Time Distribution</h5>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-dark-300">Saturday Hours</span>
                  <span className="text-sm text-accent-400 font-medium">
                    {sortedSaturday.reduce((total, activity) => total + activity.activity.duration, 0)}h
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-dark-300">Sunday Hours</span>
                  <span className="text-sm text-purple-400 font-medium">
                    {sortedSunday.reduce((total, activity) => total + activity.activity.duration, 0)}h
                  </span>
                </div>
                <div className="pt-2 border-t border-dark-600">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-white font-medium">Total Weekend</span>
                    <span className="text-sm text-white font-semibold">
                      {sortedSaturday.reduce((total, activity) => total + activity.activity.duration, 0) + 
                       sortedSunday.reduce((total, activity) => total + activity.activity.duration, 0)}h
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Category Breakdown */}
            <div className="space-y-4">
              <h5 className="text-md font-medium text-white">Categories</h5>
              <div className="space-y-2">
                {Array.from(new Set([...sortedSaturday, ...sortedSunday].map(a => a.activity.category))).map(category => {
                  const categoryActivities = [...sortedSaturday, ...sortedSunday].filter(a => a.activity.category === category);
                  return (
                    <div key={category} className="flex justify-between items-center">
                      <span className="text-sm text-dark-300 capitalize">{category}</span>
                      <span className="text-sm text-white font-medium">
                        {categoryActivities.length} activities
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="space-y-6">
        {/* View Toggle */}
        <div className="flex items-center justify-center space-x-4 mb-6">
          <div className="flex bg-dark-700 rounded-lg p-1">
            <button
              onClick={() => setActiveView('timeline')}
              className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all ${
                activeView === 'timeline' 
                  ? 'bg-accent-500 text-white shadow-lg' 
                  : 'text-dark-300 hover:text-white hover:bg-dark-600'
              }`}
            >
              <Clock className="w-4 h-4 mr-2" />
              Timeline
            </button>
            <button
              onClick={() => setActiveView('grid')}
              className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all ${
                activeView === 'grid'
                  ? 'bg-accent-500 text-white shadow-lg'
                  : 'text-dark-300 hover:text-white hover:bg-dark-600'
              }`}
            >
              <Grid className="w-4 h-4 mr-2" />
              Grid
            </button>
            <button
              onClick={() => setActiveView('calendar')}
              className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all ${
                activeView === 'calendar'
                  ? 'bg-accent-500 text-white shadow-lg'
                  : 'text-dark-300 hover:text-white hover:bg-dark-600'
              }`}
            >
              <Calendar className="w-4 h-4 mr-2" />
              Calendar
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeView === 'timeline' && (
            <motion.div
              key="timeline"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {renderTimelineView()}
            </motion.div>
          )}
          {activeView === 'grid' && (
            <motion.div
              key="grid"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {renderGridView()}
            </motion.div>
          )}
          {activeView === 'calendar' && (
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
    </DndContext>
  );
};

export default EnhancedScheduleView;
