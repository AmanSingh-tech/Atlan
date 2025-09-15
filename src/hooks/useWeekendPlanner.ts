import { useState, useEffect, useCallback } from 'react';
import { Activity, ScheduleItem, WeekendPlan, PlanTheme } from '../types';
import { generateId, calculateEndTime, isTimeSlotAvailable, findNextAvailableTime, savePlanToStorage, loadPlansFromStorage } from '../utils';

// Enhanced storage keys
const STORAGE_KEYS = {
  CURRENT_PLAN: 'weekendPlanner_currentPlan',
  SAVED_PLANS: 'weekendPlanner_savedPlans',
  USER_SETTINGS: 'weekendPlanner_userSettings'
};

export const useWeekendPlanner = () => {
  const [currentPlan, setCurrentPlan] = useState<WeekendPlan>({
    id: generateId(),
    name: 'My Weekend Plan',
    theme: 'lazy',
    saturday: [],
    sunday: [],
    createdAt: new Date(),
    updatedAt: new Date()
  });

  const [savedPlans, setSavedPlans] = useState<WeekendPlan[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Enhanced persistence - Auto-save current plan
  useEffect(() => {
    const saveCurrentPlan = () => {
      try {
        localStorage.setItem(STORAGE_KEYS.CURRENT_PLAN, JSON.stringify({
          ...currentPlan,
          updatedAt: new Date()
        }));
      } catch (error) {
        console.warn('Failed to auto-save current plan:', error);
      }
    };

    const debounceTimer = setTimeout(saveCurrentPlan, 1000);
    return () => clearTimeout(debounceTimer);
  }, [currentPlan]);

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        // Load saved plans
        const plans = loadPlansFromStorage();
        setSavedPlans(plans);

        // Load current plan if exists
        const savedCurrentPlan = localStorage.getItem(STORAGE_KEYS.CURRENT_PLAN);
        if (savedCurrentPlan) {
          const plan = JSON.parse(savedCurrentPlan);
          // Convert string dates back to Date objects
          plan.createdAt = new Date(plan.createdAt);
          plan.updatedAt = new Date(plan.updatedAt);
          setCurrentPlan(plan);
        }
      } catch (error) {
        console.error('Failed to load data:', error);
        setError('Failed to load saved data');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const addActivityToSchedule = useCallback(async (
    activity: Activity,
    day: 'saturday' | 'sunday',
    startTime?: string
  ): Promise<boolean> => {
    try {
      setError(null);
      const schedule = currentPlan[day];
      const proposedStartTime = startTime || findNextAvailableTime(schedule, activity.duration);
      
      if (!isTimeSlotAvailable(schedule, proposedStartTime, activity.duration)) {
        // Find next available slot
        const availableTime = findNextAvailableTime(schedule, activity.duration, proposedStartTime);
        if (!isTimeSlotAvailable(schedule, availableTime, activity.duration)) {
          setError('No available time slot found for this activity');
          return false;
        }
      }

      const endTime = calculateEndTime(proposedStartTime, activity.duration);
      
      const scheduleItem: ScheduleItem = {
        id: generateId(),
        activity,
        day,
        startTime: proposedStartTime,
        endTime
      };

      setCurrentPlan(prev => ({
        ...prev,
        [day]: [...prev[day], scheduleItem].sort((a, b) => a.startTime.localeCompare(b.startTime)),
        updatedAt: new Date()
      }));

      return true;
    } catch (error) {
      console.error('Failed to add activity:', error);
      setError('Failed to add activity to schedule');
      return false;
    }
  }, [currentPlan]);

  const removeActivityFromSchedule = useCallback((itemId: string, day: 'saturday' | 'sunday') => {
    try {
      setError(null);
      setCurrentPlan(prev => ({
        ...prev,
        [day]: prev[day].filter(item => item.id !== itemId),
        updatedAt: new Date()
      }));
    } catch (error) {
      console.error('Failed to remove activity:', error);
      setError('Failed to remove activity');
    }
  }, []);

  const updateActivityTime = useCallback((
    itemId: string,
    day: 'saturday' | 'sunday',
    newStartTime: string
  ): boolean => {
    try {
      setError(null);
      const schedule = currentPlan[day];
      const item = schedule.find(i => i.id === itemId);
      if (!item) return false;

      if (!isTimeSlotAvailable(schedule, newStartTime, item.activity.duration, itemId)) {
        setError('Time slot is not available');
        return false;
      }

      const newEndTime = calculateEndTime(newStartTime, item.activity.duration);

      setCurrentPlan(prev => ({
        ...prev,
        [day]: prev[day]
          .map(scheduleItem =>
            scheduleItem.id === itemId
              ? { ...scheduleItem, startTime: newStartTime, endTime: newEndTime }
              : scheduleItem
          )
          .sort((a, b) => a.startTime.localeCompare(b.startTime)),
        updatedAt: new Date()
      }));

      return true;
    } catch (error) {
      console.error('Failed to update activity time:', error);
      setError('Failed to update activity time');
      return false;
    }
  }, [currentPlan]);

  const reorderActivities = useCallback((
    day: 'saturday' | 'sunday',
    oldIndex: number,
    newIndex: number
  ) => {
    try {
      setError(null);
      setCurrentPlan(prev => {
        const schedule = [...prev[day]];
        const [reorderedItem] = schedule.splice(oldIndex, 1);
        schedule.splice(newIndex, 0, reorderedItem);
        
        return {
          ...prev,
          [day]: schedule,
          updatedAt: new Date()
        };
      });
    } catch (error) {
      console.error('Failed to reorder activities:', error);
      setError('Failed to reorder activities');
    }
  }, []);

  const moveActivityBetweenDays = useCallback((
    itemId: string,
    fromDay: 'saturday' | 'sunday',
    toDay: 'saturday' | 'sunday',
    newStartTime?: string
  ): boolean => {
    try {
      setError(null);
      
      const fromSchedule = currentPlan[fromDay];
      const toSchedule = currentPlan[toDay];
      const item = fromSchedule.find(i => i.id === itemId);
      
      if (!item) return false;

      // Determine new start time
      const startTime = newStartTime || findNextAvailableTime(toSchedule, item.activity.duration);
      
      // Check if time slot is available in destination day
      if (!isTimeSlotAvailable(toSchedule, startTime, item.activity.duration)) {
        const availableTime = findNextAvailableTime(toSchedule, item.activity.duration, startTime);
        if (!isTimeSlotAvailable(toSchedule, availableTime, item.activity.duration)) {
          setError(`No available time slot found in ${toDay} for this activity`);
          return false;
        }
      }

      const endTime = calculateEndTime(startTime, item.activity.duration);
      
      const updatedItem: ScheduleItem = {
        ...item,
        day: toDay,
        startTime,
        endTime
      };

      setCurrentPlan(prev => ({
        ...prev,
        [fromDay]: prev[fromDay].filter(i => i.id !== itemId),
        [toDay]: [...prev[toDay], updatedItem].sort((a, b) => a.startTime.localeCompare(b.startTime)),
        updatedAt: new Date()
      }));

      return true;
    } catch (error) {
      console.error('Failed to move activity between days:', error);
      setError('Failed to move activity between days');
      return false;
    }
  }, [currentPlan]);

  const updatePlanTheme = useCallback((theme: PlanTheme) => {
    try {
      setError(null);
      setCurrentPlan(prev => ({
        ...prev,
        theme,
        updatedAt: new Date()
      }));
    } catch (error) {
      console.error('Failed to update theme:', error);
      setError('Failed to update plan theme');
    }
  }, []);

  const updatePlanName = useCallback((name: string) => {
    try {
      setError(null);
      if (name.trim().length < 1) {
        setError('Plan name cannot be empty');
        return false;
      }
      setCurrentPlan(prev => ({
        ...prev,
        name: name.trim(),
        updatedAt: new Date()
      }));
      return true;
    } catch (error) {
      console.error('Failed to update plan name:', error);
      setError('Failed to update plan name');
      return false;
    }
  }, []);

  const savePlan = useCallback(async (): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Validate plan before saving
      if (currentPlan.saturday.length === 0 && currentPlan.sunday.length === 0) {
        setError('Cannot save empty plan. Add at least one activity.');
        return false;
      }

      const planToSave = {
        ...currentPlan,
        updatedAt: new Date()
      };

      await savePlanToStorage(planToSave);
      
      setSavedPlans(prev => {
        const filtered = prev.filter(p => p.id !== currentPlan.id);
        const updatedPlans = [...filtered, planToSave].sort((a, b) => 
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
        
        // Keep only the latest 50 plans to prevent storage bloat
        return updatedPlans.slice(0, 50);
      });

      return true;
    } catch (error) {
      console.error('Failed to save plan:', error);
      setError('Failed to save plan. Please try again.');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [currentPlan]);

  const loadPlan = useCallback((plan: WeekendPlan) => {
    try {
      setError(null);
      // Create a copy with updated timestamp
      const loadedPlan = {
        ...plan,
        id: generateId(), // Generate new ID for loaded plan
        updatedAt: new Date()
      };
      setCurrentPlan(loadedPlan);
    } catch (error) {
      console.error('Failed to load plan:', error);
      setError('Failed to load plan');
    }
  }, []);

  const duplicatePlan = useCallback((plan: WeekendPlan) => {
    try {
      setError(null);
      const duplicatedPlan = {
        ...plan,
        id: generateId(),
        name: `${plan.name} (Copy)`,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      setCurrentPlan(duplicatedPlan);
    } catch (error) {
      console.error('Failed to duplicate plan:', error);
      setError('Failed to duplicate plan');
    }
  }, []);

  const deletePlan = useCallback(async (planId: string): Promise<boolean> => {
    try {
      setError(null);
      setSavedPlans(prev => prev.filter(p => p.id !== planId));
      
      // Update storage
      const updatedPlans = savedPlans.filter(p => p.id !== planId);
      localStorage.setItem(STORAGE_KEYS.SAVED_PLANS, JSON.stringify(updatedPlans));
      
      return true;
    } catch (error) {
      console.error('Failed to delete plan:', error);
      setError('Failed to delete plan');
      return false;
    }
  }, [savedPlans]);

  const createNewPlan = useCallback(() => {
    try {
      setError(null);
      setCurrentPlan({
        id: generateId(),
        name: 'My Weekend Plan',
        theme: 'lazy',
        saturday: [],
        sunday: [],
        createdAt: new Date(),
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Failed to create new plan:', error);
      setError('Failed to create new plan');
    }
  }, []);

  const clearSchedule = useCallback((day?: 'saturday' | 'sunday') => {
    try {
      setError(null);
      if (day) {
        setCurrentPlan(prev => ({
          ...prev,
          [day]: [],
          updatedAt: new Date()
        }));
      } else {
        setCurrentPlan(prev => ({
          ...prev,
          saturday: [],
          sunday: [],
          updatedAt: new Date()
        }));
      }
    } catch (error) {
      console.error('Failed to clear schedule:', error);
      setError('Failed to clear schedule');
    }
  }, []);

  const exportPlan = useCallback((format: 'json' | 'csv' | 'ical') => {
    try {
      setError(null);
      const planData = {
        ...currentPlan,
        exportedAt: new Date().toISOString()
      };

      switch (format) {
        case 'json':
          return JSON.stringify(planData, null, 2);
        case 'csv':
          const csvHeader = 'Day,Activity,Start Time,End Time,Duration,Category,Cost\n';
          const csvRows = [
            ...currentPlan.saturday.map(item => 
              `Saturday,${item.activity.name},${item.startTime},${item.endTime},${item.activity.duration},${item.activity.category},${item.activity.cost}`
            ),
            ...currentPlan.sunday.map(item => 
              `Sunday,${item.activity.name},${item.startTime},${item.endTime},${item.activity.duration},${item.activity.category},${item.activity.cost}`
            )
          ].join('\n');
          return csvHeader + csvRows;
        case 'ical':
          // Basic iCal format (would need proper library for full support)
          return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//WeekendPlanner//EN
${[...currentPlan.saturday, ...currentPlan.sunday].map(item => 
  `BEGIN:VEVENT
SUMMARY:${item.activity.name}
DTSTART:${item.startTime}
DTEND:${item.endTime}
DESCRIPTION:${item.activity.description || ''}
END:VEVENT`
).join('\n')}
END:VCALENDAR`;
        default:
          throw new Error('Unsupported export format');
      }
    } catch (error) {
      console.error('Failed to export plan:', error);
      setError('Failed to export plan');
      return null;
    }
  }, [currentPlan]);

  // Stats and analytics
  const getStats = useCallback(() => {
    const totalActivities = currentPlan.saturday.length + currentPlan.sunday.length;
    const totalCost = [...currentPlan.saturday, ...currentPlan.sunday]
      .reduce((sum, item) => sum + (Number(item.activity.cost) || 0), 0);
    const totalDuration = [...currentPlan.saturday, ...currentPlan.sunday]
      .reduce((sum, item) => sum + item.activity.duration, 0);
    const categories = [...new Set([...currentPlan.saturday, ...currentPlan.sunday]
      .map(item => item.activity.category))];

    return {
      totalActivities,
      totalCost,
      totalDuration,
      categories,
      averageCost: totalActivities > 0 ? (totalCost / totalActivities) : 0,
      averageDuration: totalActivities > 0 ? (totalDuration / totalActivities) : 0
    };
  }, [currentPlan]);

  return {
    // State
    currentPlan,
    savedPlans,
    isLoading,
    error,
    
    // Plan management
    addActivityToSchedule,
    removeActivityFromSchedule,
    updateActivityTime,
    reorderActivities,
    moveActivityBetweenDays,
    updatePlanTheme,
    updatePlanName,
    savePlan,
    loadPlan,
    duplicatePlan,
    deletePlan,
    createNewPlan,
    clearSchedule,
    
    // Export functionality
    exportPlan,
    
    // Analytics
    getStats,
    
    // Error handling
    clearError: () => setError(null)
  };
};
