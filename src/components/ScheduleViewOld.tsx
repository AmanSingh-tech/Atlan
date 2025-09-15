import { useState } from 'react';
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
  viewMode?: 'timeline' | 'grid';
}

export const ScheduleView = ({
  saturday,
  sunday,
  onRemoveActivity,
  onUpdateTime,
  onClearSchedule,
  onOptimizeSchedule,
  isOptimizing = false
}: ScheduleViewProps) => {
  const [activeDay, setActiveDay] = useState<'saturday' | 'sunday'>('saturday');

  const sortedSaturday = sortScheduleByTime(saturday);
  const sortedSunday = sortScheduleByTime(sunday);

  const calculateTotalDuration = (schedule: ScheduleItem[]) => {
    return schedule.reduce((total, item) => total + item.activity.duration, 0);
  };

  const getScheduleStats = (schedule: ScheduleItem[]) => {
    const categories = schedule.reduce((acc, item) => {
      acc[item.activity.category] = (acc[item.activity.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const moods = schedule.reduce((acc, item) => {
      acc[item.activity.mood] = (acc[item.activity.mood] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return { categories, moods };
  };

  const handleTimeUpdate = (itemId: string, day: 'saturday' | 'sunday', newTime: string) => {
    const success = onUpdateTime(itemId, day, newTime);
    if (!success) {
      alert('Time slot not available. Please choose a different time.');
    }
  };

  const renderScheduleDay = (
    day: 'saturday' | 'sunday',
    schedule: ScheduleItem[],
    isActive: boolean
  ) => {
    const stats = getScheduleStats(schedule);
    const totalDuration = calculateTotalDuration(schedule);

    return (
      <div className={`flex flex-col glass-card-solid m-2 rounded-xl overflow-hidden ${isActive ? 'ring-2 ring-purple-500/50' : ''}`}>
        <div className="glass-card p-6 m-4 mb-0 rounded-xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="flex items-center gap-3 text-white text-xl font-bold">
              <span className="text-2xl floating-element">
                {day === 'saturday' ? '🌅' : '🌇'}
              </span>
              {day === 'saturday' ? 'Saturday' : 'Sunday'}
              <span className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                {schedule.length}
              </span>
            </h3>
            
            <div className="flex gap-2">
              {onOptimizeSchedule && (
                <button
                  onClick={() => onOptimizeSchedule(day)}
                  className="btn btn-accent btn-sm"
                  disabled={schedule.length === 0 || isOptimizing}
                >
                  {isOptimizing ? '⏳' : '🧠'} Optimize
                </button>
              )}
              <button
                onClick={() => onClearSchedule(day)}
                className="btn btn-danger btn-sm"
                disabled={schedule.length === 0}
              >
                🗑️ Clear
              </button>
            </div>
          </div>

          {schedule.length > 0 && (
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="glass-card p-3 text-center">
                <div className="text-lg mb-1">⏱️</div>
                <div className="text-xs text-white/70">Total Time</div>
                <div className="text-lg font-bold text-white">{totalDuration}h</div>
              </div>
              <div className="glass-card p-3 text-center">
                <div className="text-lg mb-1">🎯</div>
                <div className="text-xs text-white/70">Categories</div>
                <div className="text-lg font-bold text-white">{Object.keys(stats.categories).length}</div>
              </div>
              <div className="glass-card p-3 text-center">
                <div className="text-lg mb-1">🎭</div>
                <div className="text-xs text-white/70">Moods</div>
                <div className="text-lg font-bold text-white">{Object.keys(stats.moods).length}</div>
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {schedule.length > 0 ? (
            schedule.map((item, index) => (
              <div 
                key={item.id} 
                className="group"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex gap-4 items-start">
                  <div className="flex-shrink-0 mt-2">
                    <div className="glass-card p-2 rounded-lg">
                      <input
                        type="time"
                        value={item.startTime}
                        onChange={(e) => handleTimeUpdate(item.id, day, e.target.value)}
                        className="bg-transparent text-white text-sm font-bold w-20 focus:outline-none"
                      />
                    </div>
                  </div>
                  
                  <div className="flex-1">
                    <ActivityCard
                      activity={item.activity}
                      showRemoveButton={true}
                      showTime={true}
                      startTime={item.startTime}
                      endTime={item.endTime}
                      onRemove={() => onRemoveActivity(item.id, day)}
                    />
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="glass-card p-12 text-center">
              <div className="text-6xl mb-6 floating-element">
                {day === 'saturday' ? '🌅' : '🌇'}
              </div>
              <h4 className="text-2xl font-bold text-white mb-4">No activities planned</h4>
              <p className="text-white/70 text-lg">
                Add some activities to make your {day} amazing!
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      <div className="glass-card p-6 mb-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h2 className="text-3xl font-bold text-gradient mb-2 flex items-center gap-3">
              <span className="floating-element">📅</span>
              Weekend Schedule
            </h2>
            <p className="text-white/70">Organize your perfect weekend timeline</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="flex gap-2">
              <button
                className={`px-4 py-2 rounded-xl font-semibold transition-all duration-300 ${
                  activeDay === 'saturday' 
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg transform scale-105' 
                    : 'glass-card text-white/80 hover:text-white hover:scale-105'
                }`}
                onClick={() => setActiveDay('saturday')}
              >
                🌅 Saturday ({saturday.length})
              </button>
              <button
                className={`px-4 py-2 rounded-xl font-semibold transition-all duration-300 ${
                  activeDay === 'sunday' 
                    ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg transform scale-105' 
                    : 'glass-card text-white/80 hover:text-white hover:scale-105'
                }`}
                onClick={() => setActiveDay('sunday')}
              >
                🌇 Sunday ({sunday.length})
              </button>
            </div>

            <button
              onClick={() => onClearSchedule()}
              className="btn btn-danger btn-sm"
              disabled={saturday.length === 0 && sunday.length === 0}
            >
              🗑️ Clear All
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <div className="hidden lg:block h-full">
          <div className="grid grid-cols-2 gap-4 h-full">
            {renderScheduleDay('saturday', sortedSaturday, true)}
            {renderScheduleDay('sunday', sortedSunday, true)}
          </div>
        </div>

        <div className="block lg:hidden h-full overflow-y-auto">
          {activeDay === 'saturday' 
            ? renderScheduleDay('saturday', sortedSaturday, true)
            : renderScheduleDay('sunday', sortedSunday, true)
          }
        </div>
      </div>
    </div>
  );
};

export default ScheduleView;
