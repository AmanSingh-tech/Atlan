import { useState, useEffect } from 'react';
import { holidayService, LongWeekendPeriod } from '../services/holidayService';
import { Activity } from '../types';

interface LongWeekendPlan {
  id: string;
  name: string;
  weekend: LongWeekendPeriod;
  activities: {
    friday: Activity[];
    saturday: Activity[];
    sunday: Activity[];
    monday: Activity[];
  };
  createdAt: Date;
  updatedAt: Date;
  totalBudget?: number;
  estimatedCost?: number;
  notes?: string;
}

interface UseLongWeekendPlannerResult {
  longWeekends: LongWeekendPeriod[];
  currentWeekend: LongWeekendPeriod | null;
  currentPlan: LongWeekendPlan | null;
  holidayActivities: Activity[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  selectWeekend: (weekend: LongWeekendPeriod) => void;
  addActivityToPlan: (activity: Activity, day: keyof LongWeekendPlan['activities']) => void;
  removeActivityFromPlan: (activityId: string, day: keyof LongWeekendPlan['activities']) => void;
  savePlan: () => Promise<void>;
  loadPlan: (planId: string) => Promise<void>;
  clearPlan: () => void;
  getRecommendations: () => Activity[];
  calculateTotalCost: () => number;
  getNextLongWeekend: () => LongWeekendPeriod | null;
}

export const useLongWeekendPlanner = (): UseLongWeekendPlannerResult => {
  const [longWeekends, setLongWeekends] = useState<LongWeekendPeriod[]>([]);
  const [currentWeekend, setCurrentWeekend] = useState<LongWeekendPeriod | null>(null);
  const [currentPlan, setCurrentPlan] = useState<LongWeekendPlan | null>(null);
  const [holidayActivities, setHolidayActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load long weekends on mount
  useEffect(() => {
    try {
      setIsLoading(true);
      const weekends = holidayService.detectLongWeekends(2025);
      setLongWeekends(weekends);
      
      // Auto-select the next upcoming long weekend
      const nextWeekend = holidayService.getNextLongWeekend();
      if (nextWeekend) {
        selectWeekend(nextWeekend);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load long weekends');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const selectWeekend = (weekend: LongWeekendPeriod) => {
    try {
      setCurrentWeekend(weekend);
      
      // Generate holiday activities for this weekend
      const allActivities: Activity[] = [];
      weekend.holidays.forEach(holiday => {
        const activities = holidayService.getHolidayActivitySuggestions(holiday);
        allActivities.push(...activities);
      });
      
      // Add general long weekend recommendations
      const longWeekendRecs = holidayService.getLongWeekendRecommendations(weekend);
      allActivities.push(...longWeekendRecs);
      
      setHolidayActivities(allActivities);
      
      // Create a new plan for this weekend
      const newPlan: LongWeekendPlan = {
        id: `plan-${weekend.id}-${Date.now()}`,
        name: `${weekend.name} Plan`,
        weekend,
        activities: {
          friday: [],
          saturday: [],
          sunday: [],
          monday: []
        },
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      setCurrentPlan(newPlan);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to select weekend');
    }
  };

  const addActivityToPlan = (activity: Activity, day: keyof LongWeekendPlan['activities']) => {
    if (!currentPlan) return;
    
    try {
      const updatedPlan = {
        ...currentPlan,
        activities: {
          ...currentPlan.activities,
          [day]: [...currentPlan.activities[day], activity]
        },
        updatedAt: new Date()
      };
      
      setCurrentPlan(updatedPlan);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add activity');
    }
  };

  const removeActivityFromPlan = (activityId: string, day: keyof LongWeekendPlan['activities']) => {
    if (!currentPlan) return;
    
    try {
      const updatedPlan = {
        ...currentPlan,
        activities: {
          ...currentPlan.activities,
          [day]: currentPlan.activities[day].filter(activity => activity.id !== activityId)
        },
        updatedAt: new Date()
      };
      
      setCurrentPlan(updatedPlan);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove activity');
    }
  };

  const savePlan = async (): Promise<void> => {
    if (!currentPlan) return;
    
    try {
      setIsLoading(true);
      // Save to localStorage for now (in a real app, this would save to a backend)
      const savedPlans = JSON.parse(localStorage.getItem('longWeekendPlans') || '[]');
      const updatedPlans = [
        ...savedPlans.filter((plan: LongWeekendPlan) => plan.id !== currentPlan.id),
        { ...currentPlan, updatedAt: new Date() }
      ];
      
      localStorage.setItem('longWeekendPlans', JSON.stringify(updatedPlans));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save plan');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const loadPlan = async (planId: string): Promise<void> => {
    try {
      setIsLoading(true);
      const savedPlans = JSON.parse(localStorage.getItem('longWeekendPlans') || '[]');
      const plan = savedPlans.find((p: LongWeekendPlan) => p.id === planId);
      
      if (!plan) {
        throw new Error('Plan not found');
      }
      
      setCurrentPlan(plan);
      setCurrentWeekend(plan.weekend);
      
      // Reload holiday activities for this weekend
      const allActivities: Activity[] = [];
      plan.weekend.holidays.forEach((holiday: any) => {
        const activities = holidayService.getHolidayActivitySuggestions(holiday);
        allActivities.push(...activities);
      });
      
      const longWeekendRecs = holidayService.getLongWeekendRecommendations(plan.weekend);
      allActivities.push(...longWeekendRecs);
      
      setHolidayActivities(allActivities);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load plan');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const clearPlan = () => {
    if (!currentWeekend) return;
    
    const newPlan: LongWeekendPlan = {
      id: `plan-${currentWeekend.id}-${Date.now()}`,
      name: `${currentWeekend.name} Plan`,
      weekend: currentWeekend,
      activities: {
        friday: [],
        saturday: [],
        sunday: [],
        monday: []
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    setCurrentPlan(newPlan);
  };

  const getRecommendations = (): Activity[] => {
    if (!currentWeekend) return [];
    
    return holidayService.getLongWeekendRecommendations(currentWeekend);
  };

  const calculateTotalCost = (): number => {
    if (!currentPlan) return 0;
    
    const costMapping = {
      free: 0,
      low: 25,
      medium: 50,
      high: 100
    };
    
    let totalCost = 0;
    Object.values(currentPlan.activities).forEach(dayActivities => {
      dayActivities.forEach(activity => {
        totalCost += costMapping[activity.cost] * activity.duration;
      });
    });
    
    return totalCost;
  };

  const getNextLongWeekend = (): LongWeekendPeriod | null => {
    return holidayService.getNextLongWeekend();
  };

  return {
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
    loadPlan,
    clearPlan,
    getRecommendations,
    calculateTotalCost,
    getNextLongWeekend
  };
};
