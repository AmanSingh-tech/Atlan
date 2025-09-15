import { useState, useEffect, useCallback } from 'react';
import { Activity, ScheduleItem, WeekendPlan } from '../types';

// Advanced analytics for user behavior
export const useAnalytics = () => {
  const [analytics, setAnalytics] = useState<{
    totalPlansCreated: number;
    totalActivitiesAdded: number;
    favoriteCategories: Record<string, number>;
    averagePlanDuration: number;
    mostUsedThemes: Record<string, number>;
    planningPatterns: Record<string, number>;
  }>({
    totalPlansCreated: 0,
    totalActivitiesAdded: 0,
    favoriteCategories: {},
    averagePlanDuration: 0,
    mostUsedThemes: {},
    planningPatterns: {}
  });

  const trackEvent = useCallback((eventType: string, data: any) => {
    const event = {
      type: eventType,
      data,
      timestamp: new Date().toISOString(),
      sessionId: getSessionId()
    };

    // Store event in localStorage for offline analytics
    const events = JSON.parse(localStorage.getItem('weekendly-analytics') || '[]');
    events.push(event);
    localStorage.setItem('weekendly-analytics', JSON.stringify(events));

    // Update analytics summary
    updateAnalytics(event);
  }, []);

  const updateAnalytics = (event: any) => {
    switch (event.type) {
      case 'plan_created':
        setAnalytics(prev => ({
          ...prev,
          totalPlansCreated: prev.totalPlansCreated + 1
        }));
        break;
      case 'activity_added':
        setAnalytics(prev => ({
          ...prev,
          totalActivitiesAdded: prev.totalActivitiesAdded + 1,
          favoriteCategories: {
            ...prev.favoriteCategories,
            [event.data.category]: (prev.favoriteCategories[event.data.category] || 0) + 1
          }
        }));
        break;
      case 'theme_changed':
        setAnalytics(prev => ({
          ...prev,
          mostUsedThemes: {
            ...prev.mostUsedThemes,
            [event.data.theme]: (prev.mostUsedThemes[event.data.theme] || 0) + 1
          }
        }));
        break;
    }
  };

  const getSessionId = () => {
    let sessionId = sessionStorage.getItem('weekendly-session');
    if (!sessionId) {
      sessionId = Math.random().toString(36).substr(2, 9);
      sessionStorage.setItem('weekendly-session', sessionId);
    }
    return sessionId;
  };

  return { analytics, trackEvent };
};

// Smart recommendations based on user behavior
export const useRecommendations = (currentPlan: WeekendPlan, activities: Activity[]) => {
  const [recommendations, setRecommendations] = useState<Activity[]>([]);

  const generateRecommendations = useCallback(() => {
    const userHistory = JSON.parse(localStorage.getItem('weekendly-analytics') || '[]');
    const planHistory = JSON.parse(localStorage.getItem('weekendly-plans') || '[]');
    
    // Analyze user preferences
    const categoryPreferences = analyzeCategories(userHistory);
    const timePreferences = analyzeTimePatterns(planHistory);
    const themePreferences = analyzeThemes(planHistory);
    
    // Generate smart recommendations
    const scored = activities.map(activity => ({
      activity,
      score: calculateActivityScore(activity, categoryPreferences, timePreferences, themePreferences, currentPlan)
    }));
    
    const recommended = scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map(item => item.activity);
    
    setRecommendations(recommended);
  }, [currentPlan, activities]);

  const analyzeCategories = (history: any[]): Record<string, number> => {
    const categories: Record<string, number> = {};
    history.filter(event => event.type === 'activity_added')
      .forEach(event => {
        const category = event.data.category;
        categories[category] = (categories[category] || 0) + 1;
      });
    return categories;
  };

  const analyzeTimePatterns = (plans: WeekendPlan[]) => {
    const patterns = { morning: 0, afternoon: 0, evening: 0 };
    plans.forEach(plan => {
      [...plan.saturday, ...plan.sunday].forEach(item => {
        const hour = parseInt(item.startTime.split(':')[0]);
        if (hour < 12) patterns.morning++;
        else if (hour < 18) patterns.afternoon++;
        else patterns.evening++;
      });
    });
    return patterns;
  };

  const analyzeThemes = (plans: WeekendPlan[]): Record<string, number> => {
    const themes: Record<string, number> = {};
    plans.forEach(plan => {
      themes[plan.theme] = (themes[plan.theme] || 0) + 1;
    });
    return themes;
  };

  const calculateActivityScore = (
    activity: Activity,
    categoryPrefs: Record<string, number>,
    _timePrefs: Record<string, number>,
    _themePrefs: Record<string, number>,
    plan: WeekendPlan
  ) => {
    let score = 0;
    
    // Category preference weight
    score += (categoryPrefs[activity.category] || 0) * 3;
    
    // Theme compatibility
    score += getThemeCompatibility(activity, plan.theme) * 2;
    
    // Avoid duplicates
    const hasActivity = [...plan.saturday, ...plan.sunday]
      .some(item => item.activity.category === activity.category);
    if (hasActivity) score -= 5;
    
    // Duration balance
    const totalDuration = [...plan.saturday, ...plan.sunday]
      .reduce((sum, item) => sum + item.activity.duration, 0);
    if (totalDuration < 8 && activity.duration <= 2) score += 2;
    if (totalDuration > 12 && activity.duration > 3) score -= 2;
    
    return score;
  };

  const getThemeCompatibility = (activity: Activity, theme: string): number => {
    const compatibility: Record<string, Record<string, number>> = {
      lazy: { relaxation: 3, wellness: 2, food: 2, entertainment: 1 },
      adventurous: { outdoor: 3, creative: 2, social: 2, entertainment: 1 },
      family: { social: 3, food: 2, entertainment: 2, outdoor: 1 },
      romantic: { food: 3, entertainment: 2, wellness: 2, outdoor: 1 },
      productive: { learning: 3, creative: 2, wellness: 1, food: 1 },
      social: { social: 3, entertainment: 2, food: 2, outdoor: 1 },
      wellness: { wellness: 3, outdoor: 2, relaxation: 2, food: 1 }
    };
    
    return compatibility[theme]?.[activity.category] || 0;
  };

  useEffect(() => {
    generateRecommendations();
  }, [generateRecommendations]);

  return { recommendations, generateRecommendations };
};

// Conflict detection and resolution
export const useConflictDetection = () => {
  const detectConflicts = useCallback((schedule: ScheduleItem[]) => {
    const conflicts = [];
    
    for (let i = 0; i < schedule.length; i++) {
      for (let j = i + 1; j < schedule.length; j++) {
        const item1 = schedule[i];
        const item2 = schedule[j];
        
        if (hasTimeOverlap(item1, item2)) {
          conflicts.push({
            type: 'time_overlap',
            items: [item1, item2],
            severity: 'high',
            suggestion: 'Adjust start times to avoid overlap'
          });
        }
        
        if (hasLocationConflict(item1, item2)) {
          conflicts.push({
            type: 'location_conflict',
            items: [item1, item2],
            severity: 'medium',
            suggestion: 'Consider travel time between activities'
          });
        }
        
        if (hasEnergyConflict(item1, item2)) {
          conflicts.push({
            type: 'energy_conflict',
            items: [item1, item2],
            severity: 'low',
            suggestion: 'Balance high and low energy activities'
          });
        }
      }
    }
    
    return conflicts;
  }, []);

  const hasTimeOverlap = (item1: ScheduleItem, item2: ScheduleItem) => {
    const start1 = item1.startTime;
    const end1 = item1.endTime;
    const start2 = item2.startTime;
    const end2 = item2.endTime;
    
    return (start1 < end2 && start2 < end1);
  };

  const hasLocationConflict = (item1: ScheduleItem, item2: ScheduleItem) => {
    // Check if activities require different locations and have insufficient travel time
    const isOutdoor1 = item1.activity.isOutdoor;
    const isOutdoor2 = item2.activity.isOutdoor;
    
    if (isOutdoor1 !== isOutdoor2) {
      const gap = calculateTimeGap(item1.endTime, item2.startTime);
      return gap < 30; // Less than 30 minutes travel time
    }
    
    return false;
  };

  const hasEnergyConflict = (item1: ScheduleItem, item2: ScheduleItem) => {
    const highEnergyMoods = ['energetic', 'adventurous'];
    const isHighEnergy1 = highEnergyMoods.includes(item1.activity.mood);
    const isHighEnergy2 = highEnergyMoods.includes(item2.activity.mood);
    
    // Flag if too many consecutive high-energy activities
    return isHighEnergy1 && isHighEnergy2 && 
           calculateTimeGap(item1.endTime, item2.startTime) < 60;
  };

  const calculateTimeGap = (endTime: string, startTime: string) => {
    const [endHour, endMin] = endTime.split(':').map(Number);
    const [startHour, startMin] = startTime.split(':').map(Number);
    
    const endMinutes = endHour * 60 + endMin;
    const startMinutes = startHour * 60 + startMin;
    
    return startMinutes - endMinutes;
  };

  const resolveConflicts = useCallback((conflicts: any[], schedule: ScheduleItem[]) => {
    const resolved = [...schedule];
    
    conflicts.forEach(conflict => {
      if (conflict.type === 'time_overlap') {
        // Auto-resolve by adjusting start time of second activity
        const [item1, item2] = conflict.items;
        const item2Index = resolved.findIndex(item => item.id === item2.id);
        if (item2Index !== -1) {
          resolved[item2Index] = {
            ...item2,
            startTime: item1.endTime,
            endTime: addHoursToTime(item1.endTime, item2.activity.duration)
          };
        }
      }
    });
    
    return resolved;
  }, []);

  const addHoursToTime = (time: string, hours: number) => {
    const [hour, minute] = time.split(':').map(Number);
    const totalMinutes = hour * 60 + minute + (hours * 60);
    const newHour = Math.floor(totalMinutes / 60) % 24;
    const newMinute = totalMinutes % 60;
    return `${newHour.toString().padStart(2, '0')}:${newMinute.toString().padStart(2, '0')}`;
  };

  return { detectConflicts, resolveConflicts };
};
