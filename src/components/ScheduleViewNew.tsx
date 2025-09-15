import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar } from 'lucide-react';
import { ScheduleItem } from '../types';
import { ActivityCard } from './ActivityCard';
import { sortScheduleByTime } from '../utils';

interface ScheduleViewProps {
  saturday: ScheduleItem[];
  sunday: ScheduleItem[];
  onRemoveActivity: (itemId: string, day: 'saturday' | 'sunday') => void;
  onUpdateTime: (itemId: string, day: 'saturday' | 'sunday', newStartTime: string) => boolean;
  onReorderActivities?: (day: 'saturday' | 'sunday', dragIndex: number, hoverIndex: number) => void;
  onClearSchedule: (day?: 'saturday' | 'sunday') => void;
  onOptimizeSchedule?: (day: 'saturday' | 'sunday') => void;
  isOptimizing?: boolean;
  viewMode?: 'timeline' | 'grid' | 'calendar';
}

export const ScheduleView = ({
  saturday,
  sunday,
  onRemoveActivity,
  onClearSchedule,
  onOptimizeSchedule,
  isOptimizing = false,
  viewMode = 'timeline'
}: ScheduleViewProps) => {
  const [activeDay, setActiveDay] = useState<'saturday' | 'sunday'>('saturday');

  const sortedSaturday = sortScheduleByTime(saturday);
  const sortedSunday = sortScheduleByTime(sunday);

  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 6; hour <= 23; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
      if (hour < 23) {
        slots.push(`${hour.toString().padStart(2, '0')}:30`);
      }
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  const getActivityAtTime = (schedule: ScheduleItem[], timeSlot: string) => {
    return schedule.find(item => {
      const startTime = item.startTime;
      const endTime = item.endTime;
      return timeSlot >= startTime && timeSlot < endTime;
    });
  };

  const calculateTotalDuration = (schedule: ScheduleItem[]) => {
    return schedule.reduce((total, item) => total + item.activity.duration, 0);
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const renderTimelineView = () => {
    const currentSchedule = activeDay === 'saturday' ? sortedSaturday : sortedSunday;
    
    return (
      <div className="space-y-6">
        {/* Day Navigation */}
        <div className="flex items-center justify-center gap-4 mb-6">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveDay('saturday')}
            className={`px-6 py-3 rounded-lg font-medium transition-all ${
              activeDay === 'saturday' 
                ? 'bg-accent-500 text-white shadow-lg' 
                : 'professional-btn professional-btn-secondary'
            }`}
          >
            🌅 Saturday ({saturday.length})
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveDay('sunday')}
            className={`px-6 py-3 rounded-lg font-medium transition-all ${
              activeDay === 'sunday' 
                ? 'bg-accent-500 text-white shadow-lg' 
                : 'professional-btn professional-btn-secondary'
            }`}
          >
            🌇 Sunday ({sunday.length})
          </motion.button>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Time Labels */}
          <div className="flex flex-col space-y-4">
            {timeSlots.map((timeSlot, index) => {
              const activity = getActivityAtTime(currentSchedule, timeSlot);
              const isHourMark = timeSlot.endsWith(':00');
              
              return (
                <motion.div
                  key={timeSlot}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.02 }}
                  className={`flex items-center gap-4 ${isHourMark ? 'min-h-[60px]' : 'min-h-[40px]'}`}
                >
                  {/* Time Label */}
                  <div className={`w-20 text-right ${isHourMark ? 'text-white font-medium' : 'text-dark-400 text-sm'}`}>
                    {isHourMark ? formatTime(timeSlot) : ''}
                  </div>
                  
                  {/* Timeline Line */}
                  <div className="relative">
                    <div className={`w-3 h-3 rounded-full ${
                      activity ? 'bg-accent-500' : isHourMark ? 'bg-dark-600' : 'bg-dark-700'
                    }`} />
                    {index < timeSlots.length - 1 && (
                      <div className={`absolute top-3 left-1/2 transform -translate-x-1/2 w-0.5 ${
                        isHourMark ? 'h-16 bg-dark-600' : 'h-10 bg-dark-700'
                      }`} />
                    )}
                  </div>
                  
                  {/* Activity Content */}
                  <div className="flex-1">
                    {activity ? (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="professional-card p-4"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{activity.activity.icon}</span>
                            <div>
                              <h4 className="text-white font-medium">{activity.activity.name}</h4>
                              <p className="text-dark-300 text-sm">
                                {formatTime(activity.startTime)} - {formatTime(activity.endTime)}
                                <span className="ml-2 text-accent-400">({activity.activity.duration}h)</span>
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => onRemoveActivity(activity.id, activeDay)}
                            className="professional-btn professional-btn-secondary text-sm p-2"
                          >
                            ✕
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      isHourMark && (
                        <div className="text-dark-500 text-sm italic py-2">
                          Available time slot
                        </div>
                      )
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderGridView = () => {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Saturday */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="professional-card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-white flex items-center">
              🌅 Saturday
              <span className="ml-2 px-2 py-1 bg-accent-500 text-white text-sm rounded-full">
                {saturday.length}
              </span>
            </h3>
            <div className="flex gap-2">
              {onOptimizeSchedule && (
                <button
                  onClick={() => onOptimizeSchedule('saturday')}
                  className="professional-btn professional-btn-primary text-sm"
                  disabled={saturday.length === 0 || isOptimizing}
                >
                  {isOptimizing ? '⏳' : '🧠'} Optimize
                </button>
              )}
              <button
                onClick={() => onClearSchedule('saturday')}
                className="professional-btn professional-btn-secondary text-sm"
                disabled={saturday.length === 0}
              >
                🗑️
              </button>
            </div>
          </div>
          
          <div className="space-y-3">
            {sortedSaturday.length > 0 ? (
              sortedSaturday.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <ActivityCard
                    activity={item.activity}
                    onRemove={() => onRemoveActivity(item.id, 'saturday')}
                    showRemoveButton={true}
                    showTime={true}
                    startTime={item.startTime}
                    endTime={item.endTime}
                  />
                </motion.div>
              ))
            ) : (
              <div className="text-center py-8 text-dark-400">
                <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No activities planned for Saturday</p>
              </div>
            )}
          </div>
          
          {/* Saturday Stats */}
          {saturday.length > 0 && (
            <div className="mt-4 p-4 bg-dark-700 rounded-lg">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-dark-300">Total Time:</span>
                  <span className="text-white ml-2 font-medium">{calculateTotalDuration(saturday)}h</span>
                </div>
                <div>
                  <span className="text-dark-300">Activities:</span>
                  <span className="text-white ml-2 font-medium">{saturday.length}</span>
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* Sunday */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="professional-card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-white flex items-center">
              🌇 Sunday
              <span className="ml-2 px-2 py-1 bg-accent-500 text-white text-sm rounded-full">
                {sunday.length}
              </span>
            </h3>
            <div className="flex gap-2">
              {onOptimizeSchedule && (
                <button
                  onClick={() => onOptimizeSchedule('sunday')}
                  className="professional-btn professional-btn-primary text-sm"
                  disabled={sunday.length === 0 || isOptimizing}
                >
                  {isOptimizing ? '⏳' : '🧠'} Optimize
                </button>
              )}
              <button
                onClick={() => onClearSchedule('sunday')}
                className="professional-btn professional-btn-secondary text-sm"
                disabled={sunday.length === 0}
              >
                🗑️
              </button>
            </div>
          </div>
          
          <div className="space-y-3">
            {sortedSunday.length > 0 ? (
              sortedSunday.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <ActivityCard
                    activity={item.activity}
                    onRemove={() => onRemoveActivity(item.id, 'sunday')}
                    showRemoveButton={true}
                    showTime={true}
                    startTime={item.startTime}
                    endTime={item.endTime}
                  />
                </motion.div>
              ))
            ) : (
              <div className="text-center py-8 text-dark-400">
                <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No activities planned for Sunday</p>
              </div>
            )}
          </div>
          
          {/* Sunday Stats */}
          {sunday.length > 0 && (
            <div className="mt-4 p-4 bg-dark-700 rounded-lg">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-dark-300">Total Time:</span>
                  <span className="text-white ml-2 font-medium">{calculateTotalDuration(sunday)}h</span>
                </div>
                <div>
                  <span className="text-dark-300">Activities:</span>
                  <span className="text-white ml-2 font-medium">{sunday.length}</span>
                </div>
              </div>
            </div>
          )}
        </motion.div>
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
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-white">Weekend Calendar View</h3>
            <div className="text-dark-300 text-sm">
              {currentWeekend.saturday.toLocaleDateString()} - {currentWeekend.sunday.toLocaleDateString()}
            </div>
          </div>
          
          {/* Weekend Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Saturday Calendar Day */}
            <div className="bg-dark-700 rounded-lg p-4">
              <div className="text-center mb-4">
                <div className="text-lg font-semibold text-white">Saturday</div>
                <div className="text-2xl font-bold text-accent-400">{currentWeekend.saturday.getDate()}</div>
                <div className="text-sm text-dark-300">{currentWeekend.saturday.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</div>
              </div>
              
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {sortedSaturday.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-dark-800 rounded-lg p-3 hover:bg-dark-600 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{item.activity.icon}</span>
                      <div className="flex-1">
                        <div className="text-white text-sm font-medium truncate">{item.activity.name}</div>
                        <div className="text-dark-300 text-xs">
                          {formatTime(item.startTime)} - {formatTime(item.endTime)}
                        </div>
                      </div>
                      <button
                        onClick={() => onRemoveActivity(item.id, 'saturday')}
                        className="text-dark-400 hover:text-white transition-colors"
                      >
                        ✕
                      </button>
                    </div>
                  </motion.div>
                ))}
                {sortedSaturday.length === 0 && (
                  <div className="text-center py-8 text-dark-500">
                    <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No plans yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Sunday Calendar Day */}
            <div className="bg-dark-700 rounded-lg p-4">
              <div className="text-center mb-4">
                <div className="text-lg font-semibold text-white">Sunday</div>
                <div className="text-2xl font-bold text-accent-400">{currentWeekend.sunday.getDate()}</div>
                <div className="text-sm text-dark-300">{currentWeekend.sunday.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</div>
              </div>
              
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {sortedSunday.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-dark-800 rounded-lg p-3 hover:bg-dark-600 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{item.activity.icon}</span>
                      <div className="flex-1">
                        <div className="text-white text-sm font-medium truncate">{item.activity.name}</div>
                        <div className="text-dark-300 text-xs">
                          {formatTime(item.startTime)} - {formatTime(item.endTime)}
                        </div>
                      </div>
                      <button
                        onClick={() => onRemoveActivity(item.id, 'sunday')}
                        className="text-dark-400 hover:text-white transition-colors"
                      >
                        ✕
                      </button>
                    </div>
                  </motion.div>
                ))}
                {sortedSunday.length === 0 && (
                  <div className="text-center py-8 text-dark-500">
                    <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No plans yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Weekend Summary */}
        <div className="professional-card p-6">
          <h4 className="text-lg font-semibold text-white mb-4">Weekend Summary</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-dark-700 rounded-lg">
              <div className="text-2xl text-accent-400 mb-1">📅</div>
              <div className="text-xl font-bold text-white">{saturday.length + sunday.length}</div>
              <div className="text-sm text-dark-300">Total Activities</div>
            </div>
            <div className="text-center p-3 bg-dark-700 rounded-lg">
              <div className="text-2xl text-accent-400 mb-1">⏱️</div>
              <div className="text-xl font-bold text-white">{calculateTotalDuration([...saturday, ...sunday])}h</div>
              <div className="text-sm text-dark-300">Total Time</div>
            </div>
            <div className="text-center p-3 bg-dark-700 rounded-lg">
              <div className="text-2xl text-accent-400 mb-1">🌅</div>
              <div className="text-xl font-bold text-white">{saturday.length}</div>
              <div className="text-sm text-dark-300">Saturday Plans</div>
            </div>
            <div className="text-center p-3 bg-dark-700 rounded-lg">
              <div className="text-2xl text-accent-400 mb-1">🌇</div>
              <div className="text-xl font-bold text-white">{sunday.length}</div>
              <div className="text-sm text-dark-300">Sunday Plans</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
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
};

export default ScheduleView;
