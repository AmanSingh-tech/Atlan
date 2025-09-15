import React, { useState } from 'react';
import { Activity } from '../types';
import { useLongWeekendPlanner } from '../hooks/useLongWeekendPlanner';
import { Holiday } from '../services/holidayService';
import { Calendar, Clock, Star, Gift, Sparkles, TrendingUp, Users, Save, RotateCcw, DollarSign, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface LongWeekendPlannerProps {}

export const LongWeekendPlanner: React.FC<LongWeekendPlannerProps> = () => {
  const {
    longWeekends,
    currentWeekend,
    currentPlan,
    holidayActivities,
    isLoading,
    error,
    selectWeekend,
    addActivityToPlan,
    removeActivityFromPlan,
    savePlan,
    clearPlan,
    calculateTotalCost
  } = useLongWeekendPlanner();

  const [activeDay, setActiveDay] = useState<'friday' | 'saturday' | 'sunday' | 'monday'>('saturday');
  const [showHolidayInfo, setShowHolidayInfo] = useState(false);

  const getDayDisplayName = (day: string): string => {
    const names: { [key: string]: string } = {
      friday: 'Friday',
      saturday: 'Saturday', 
      sunday: 'Sunday',
      monday: 'Monday'
    };
    return names[day] || day;
  };

  const getDayDate = (day: string): string => {
    if (!currentWeekend) return '';
    
    const startDate = new Date(currentWeekend.startDate);
    const dayIndex = ['friday', 'saturday', 'sunday', 'monday'].indexOf(day);
    const date = new Date(startDate);
    date.setDate(date.getDate() + dayIndex);
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getActiveDays = (): Array<'friday' | 'saturday' | 'sunday' | 'monday'> => {
    if (!currentWeekend) return ['saturday', 'sunday'];
    
    const startDate = new Date(currentWeekend.startDate);
    const dayOfWeekStart = startDate.getDay();
    const duration = currentWeekend.duration;
    
    // Determine which days are included based on the weekend structure
    if (duration === 3) {
      if (dayOfWeekStart === 5) { // Friday start
        return ['friday', 'saturday', 'sunday'];
      } else { // Monday end
        return ['saturday', 'sunday', 'monday'];
      }
    } else if (duration >= 4) {
      return ['friday', 'saturday', 'sunday', 'monday'];
    }
    
    return ['saturday', 'sunday'];
  };

  const handleSavePlan = async () => {
    try {
      await savePlan();
      toast.success('Long weekend plan saved successfully!');
    } catch (error) {
      toast.error('Failed to save plan');
    }
  };

  const handleClearPlan = () => {
    clearPlan();
    toast.success('Plan cleared');
  };

  const handleAddActivity = (activity: Activity) => {
    addActivityToPlan(activity, activeDay);
    toast.success(`Added "${activity.name}" to ${getDayDisplayName(activeDay)}`);
  };

  const handleRemoveActivity = (activityId: string) => {
    removeActivityFromPlan(activityId, activeDay);
    toast.success('Activity removed');
  };

  const HolidayInfoPanel = ({ holidays }: { holidays: Holiday[] }) => (
    <div className="bg-gradient-to-r from-red-900/20 to-green-900/20 rounded-xl p-6 mb-6 border border-red-500/20">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Gift className="w-5 h-5 text-red-400" />
          <h3 className="text-lg font-semibold text-white">Holiday Information</h3>
        </div>
        <button
          onClick={() => setShowHolidayInfo(!showHolidayInfo)}
          className="text-red-400 hover:text-red-300 transition-colors"
        >
          {showHolidayInfo ? 'Hide' : 'Show'} Details
        </button>
      </div>

      {showHolidayInfo && (
        <div className="space-y-4">
          {holidays.map(holiday => (
            <div key={holiday.id} className="bg-black/20 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-white">{holiday.name}</h4>
                <span className="text-xs px-2 py-1 bg-red-500/20 text-red-300 rounded-full">
                  {holiday.type}
                </span>
              </div>
              <p className="text-gray-300 text-sm mb-2">{holiday.description}</p>
              
              {holiday.traditions && holiday.traditions.length > 0 && (
                <div className="mt-2">
                  <p className="text-xs text-gray-400 mb-1">Traditions:</p>
                  <div className="flex flex-wrap gap-1">
                    {holiday.traditions.map((tradition, index) => (
                      <span 
                        key={index}
                        className="text-xs px-2 py-1 bg-yellow-500/20 text-yellow-300 rounded-full"
                      >
                        {tradition}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading long weekends...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-400 mb-4">Error: {error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="professional-btn professional-btn-secondary"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Long Weekend Selector */}
      <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-blue-400" />
            <h2 className="text-xl font-bold text-white">Long Weekend Planner</h2>
          </div>
          
          {currentPlan && (
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1 text-green-400 text-sm">
                <DollarSign className="w-4 h-4" />
                <span>${calculateTotalCost()}</span>
              </div>
              <button
                onClick={handleSavePlan}
                className="professional-btn professional-btn-primary text-sm"
              >
                <Save className="w-4 h-4 mr-1" />
                Save
              </button>
              <button
                onClick={handleClearPlan}
                className="professional-btn professional-btn-secondary text-sm"
              >
                <RotateCcw className="w-4 h-4 mr-1" />
                Clear
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {longWeekends.slice(0, 6).map(weekend => (
            <div
              key={weekend.id}
              className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                currentWeekend?.id === weekend.id
                  ? 'bg-blue-500/20 border-blue-400'
                  : 'bg-black/20 border-gray-600 hover:border-blue-500/50'
              }`}
              onClick={() => selectWeekend(weekend)}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-white text-sm">{weekend.name}</h3>
                <span className="text-xs px-2 py-1 bg-blue-500/20 text-blue-300 rounded-full">
                  {weekend.duration} days
                </span>
              </div>
              
              <div className="flex items-center space-x-2 mb-2">
                <Calendar className="w-3 h-3 text-gray-400" />
                <span className="text-gray-300 text-xs">
                  {new Date(weekend.startDate).toLocaleDateString()} - {new Date(weekend.endDate).toLocaleDateString()}
                </span>
              </div>

              {weekend.holidays.length > 0 && (
                <div className="space-y-1">
                  {weekend.holidays.map((holiday: any) => (
                    <div key={holiday.id} className="flex items-center space-x-1">
                      <Gift className="w-3 h-3 text-red-400" />
                      <span className="text-red-300 text-xs">{holiday.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {currentWeekend && currentPlan && (
        <>
          {/* Weekend Overview */}
          <div className="bg-gradient-to-r from-purple-900/30 to-blue-900/30 rounded-xl p-6 mb-6 border border-purple-500/20">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-purple-400" />
                <h2 className="text-xl font-bold text-white">
                  {currentWeekend.name}
                </h2>
              </div>
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-green-400" />
                <span className="text-green-300 text-sm">
                  {currentWeekend.duration} days
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {getActiveDays().map(day => (
                <div 
                  key={day}
                  className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                    activeDay === day 
                      ? 'bg-purple-500/20 border-purple-400' 
                      : 'bg-black/20 border-gray-600 hover:border-purple-500/50'
                  }`}
                  onClick={() => setActiveDay(day)}
                >
                  <h3 className="font-medium text-white text-sm">{getDayDisplayName(day)}</h3>
                  <p className="text-gray-300 text-xs">{getDayDate(day)}</p>
                  <p className="text-purple-300 text-xs mt-1">
                    {currentPlan.activities[day].length} activities
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Holiday Information */}
          {currentWeekend.holidays.length > 0 && (
            <HolidayInfoPanel holidays={currentWeekend.holidays} />
          )}

          {/* Activity Recommendations */}
          <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center space-x-2 mb-4">
              <Sparkles className="w-5 h-5 text-purple-400" />
              <h3 className="text-lg font-semibold text-white">Holiday Recommendations</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {holidayActivities.slice(0, 6).map(activity => (
                <div 
                  key={activity.id}
                  className="bg-black/30 rounded-lg p-4 border border-gray-600 hover:border-purple-400 transition-colors cursor-pointer group"
                  onClick={() => handleAddActivity(activity)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">{activity.icon}</span>
                      <h4 className="font-medium text-white text-sm">{activity.name}</h4>
                    </div>
                    <div className="flex items-center space-x-2">
                      {activity.rating && (
                        <div className="flex items-center space-x-1">
                          <Star className="w-3 h-3 text-yellow-400 fill-current" />
                          <span className="text-xs text-gray-300">{activity.rating}</span>
                        </div>
                      )}
                      <button className="opacity-0 group-hover:opacity-100 transition-opacity">
                        <Plus className="w-4 h-4 text-purple-400" />
                      </button>
                    </div>
                  </div>
                  
                  <p className="text-gray-300 text-xs mb-2 line-clamp-2">{activity.description}</p>
                  
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span className="text-gray-400">{activity.duration}h</span>
                    </div>
                    <span className={`px-2 py-1 rounded-full ${
                      activity.cost === 'free' ? 'bg-green-500/20 text-green-300' :
                      activity.cost === 'low' ? 'bg-blue-500/20 text-blue-300' :
                      activity.cost === 'medium' ? 'bg-yellow-500/20 text-yellow-300' :
                      'bg-red-500/20 text-red-300'
                    }`}>
                      {activity.cost}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Day-by-Day Planning */}
          <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">
                {getDayDisplayName(activeDay)} Plan
              </h3>
              <span className="text-gray-400 text-sm">
                {getDayDate(activeDay)}
              </span>
            </div>

            {currentPlan.activities[activeDay].length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 mb-2">No activities planned for {getDayDisplayName(activeDay)}</p>
                <p className="text-gray-500 text-sm">Select activities from the recommendations above</p>
              </div>
            ) : (
              <div className="space-y-3">
                {currentPlan.activities[activeDay].map((activity, index) => (
                  <div 
                    key={`${activity.id}-${index}`}
                    className="bg-black/30 rounded-lg p-4 border border-gray-600 group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <span className="text-lg">{activity.icon}</span>
                        <div>
                          <h4 className="font-medium text-white">{activity.name}</h4>
                          <p className="text-gray-300 text-sm">{activity.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="text-right text-sm">
                          <div className="text-gray-400">{activity.duration}h</div>
                          <div className="text-gray-500">{activity.cost}</div>
                        </div>
                        <button
                          onClick={() => handleRemoveActivity(activity.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
