import { Activity, ScheduleItem, WeekendPlan, PlanTheme } from '../types';
import { generateId, calculateEndTime } from '../utils';

export interface SchedulingOptions {
  preferredStartTime?: string;
  maxActivitiesPerDay?: number;
  balanceEnergyLevels?: boolean;
  considerWeather?: boolean;
  avoidConflicts?: boolean;
}

export interface UserPreferences {
  categories: Record<string, number>;
  moods: Record<string, number>;
  themes: Record<string, number>;
  durations: Record<number, number>;
  costs: Record<string, number>;
  timeSlots: {
    morning: number;
    afternoon: number;
    evening: number;
  };
}

export interface OptimizationResult {
  schedule: ScheduleItem[];
  score: number;
  suggestions: string[];
  conflicts: string[];
}

export class SmartScheduler {
  static generateOptimalSchedule(
    activities: Activity[], 
    day: 'saturday' | 'sunday',
    theme: PlanTheme,
    options: SchedulingOptions = {}
  ): OptimizationResult {
    const {
      preferredStartTime = '09:00',
      maxActivitiesPerDay = 6,
      balanceEnergyLevels = true,
      avoidConflicts = true
    } = options;

    // Score and rank activities based on theme and preferences
    const scoredActivities = this.scoreActivities(activities, theme);
    
    // Select best activities within limits
    const selectedActivities = scoredActivities
      .slice(0, maxActivitiesPerDay)
      .map(item => item.activity);

    // Generate initial schedule
    let schedule = this.createInitialSchedule(selectedActivities, day, preferredStartTime);

    // Apply optimizations
    if (balanceEnergyLevels) {
      schedule = this.balanceEnergyLevels(schedule);
    }

    if (avoidConflicts) {
      schedule = this.resolveConflicts(schedule);
    }

    // Calculate optimization score
    const score = this.calculateScheduleScore(schedule, theme);
    
    // Generate suggestions
    const suggestions = this.generateSuggestions(schedule, theme);
    
    // Detect remaining conflicts
    const conflicts = this.detectConflicts(schedule);

    return {
      schedule,
      score,
      suggestions,
      conflicts
    };
  }

  private static scoreActivities(activities: Activity[], theme: PlanTheme): Array<{activity: Activity, score: number}> {
    return activities.map(activity => ({
      activity,
      score: this.calculateActivityScore(activity, theme)
    })).sort((a, b) => b.score - a.score);
  }

  private static calculateActivityScore(activity: Activity, theme: PlanTheme): number {
    let score = 5; // Base score

    // Theme compatibility scoring
    const themeBonus = this.getThemeCompatibilityScore(activity, theme);
    score += themeBonus;

    // Duration scoring (prefer balanced durations)
    if (activity.duration >= 1 && activity.duration <= 3) {
      score += 2;
    } else if (activity.duration > 3) {
      score += 1;
    }

    // Cost scoring (slightly prefer lower cost)
    const costScores = { free: 3, low: 2, medium: 1, high: 0 };
    score += costScores[activity.cost] || 0;

    // Mood diversity bonus
    const moodBonus = this.getMoodDiversityScore(activity.mood);
    score += moodBonus;

    return score;
  }

  private static getThemeCompatibilityScore(activity: Activity, theme: PlanTheme): number {
    const compatibility: Record<PlanTheme, Record<string, number>> = {
      lazy: {
        relaxation: 10, wellness: 7, food: 7, entertainment: 5,
        creative: 3, social: 2, learning: 2, outdoor: 1
      },
      adventurous: {
        outdoor: 10, creative: 7, social: 7, entertainment: 5,
        wellness: 3, food: 3, learning: 3, relaxation: 1
      },
      family: {
        social: 10, food: 8, entertainment: 7, outdoor: 6,
        creative: 5, wellness: 4, learning: 3, relaxation: 3
      },
      romantic: {
        food: 10, entertainment: 7, wellness: 6, relaxation: 5,
        creative: 4, outdoor: 3, social: 2, learning: 1
      },
      productive: {
        learning: 10, creative: 8, wellness: 5, food: 3,
        entertainment: 2, social: 2, outdoor: 2, relaxation: 1
      },
      social: {
        social: 10, entertainment: 8, food: 7, outdoor: 5,
        creative: 4, wellness: 3, learning: 2, relaxation: 2
      },
      wellness: {
        wellness: 10, relaxation: 8, outdoor: 6, food: 4,
        creative: 3, entertainment: 2, social: 2, learning: 2
      },
      cultural: {
        learning: 10, entertainment: 8, creative: 7, social: 5,
        wellness: 3, food: 3, outdoor: 2, relaxation: 2
      },
      fitness: {
        outdoor: 10, wellness: 8, social: 5, entertainment: 3,
        food: 3, creative: 2, learning: 2, relaxation: 1
      },
      creative: {
        creative: 10, learning: 7, entertainment: 5, social: 4,
        wellness: 3, food: 2, outdoor: 2, relaxation: 2
      }
    };

    return compatibility[theme]?.[activity.category] || 0;
  }

  private static getMoodDiversityScore(mood: string): number {
    // Encourage mood diversity in schedules
    const moodScores: Record<string, number> = {
      energetic: 2, relaxed: 2, happy: 3, adventurous: 2,
      peaceful: 2, social: 2, focused: 1
    };
    return moodScores[mood] || 1;
  }

  private static createInitialSchedule(
    activities: Activity[], 
    day: 'saturday' | 'sunday', 
    startTime: string
  ): ScheduleItem[] {
    let currentTime = startTime;
    const schedule: ScheduleItem[] = [];

    for (const activity of activities) {
      const endTime = calculateEndTime(currentTime, activity.duration);
      
      schedule.push({
        id: generateId(),
        activity,
        day,
        startTime: currentTime,
        endTime
      });

      // Add buffer time between activities (15 minutes)
      const bufferTime = this.addMinutesToTime(endTime, 15);
      currentTime = bufferTime;
    }

    return schedule;
  }

  private static balanceEnergyLevels(schedule: ScheduleItem[]): ScheduleItem[] {
    const balanced = [...schedule];
    const highEnergyMoods = ['energetic', 'adventurous', 'social'];
    const lowEnergyMoods = ['relaxed', 'peaceful', 'focused'];

    // Try to alternate high and low energy activities
    for (let i = 0; i < balanced.length - 1; i++) {
      const currentMood = balanced[i].activity.mood;
      const nextMood = balanced[i + 1].activity.mood;

      const currentIsHighEnergy = highEnergyMoods.includes(currentMood);
      const nextIsHighEnergy = highEnergyMoods.includes(nextMood);

      // If we have two consecutive high-energy activities, try to swap
      if (currentIsHighEnergy && nextIsHighEnergy) {
        // Look for a low-energy activity to swap with
        for (let j = i + 2; j < balanced.length; j++) {
          const candidateMood = balanced[j].activity.mood;
          if (lowEnergyMoods.includes(candidateMood)) {
            // Swap activities
            [balanced[i + 1], balanced[j]] = [balanced[j], balanced[i + 1]];
            break;
          }
        }
      }
    }

    // Recalculate times after reordering
    return this.recalculateTimes(balanced);
  }

  private static resolveConflicts(schedule: ScheduleItem[]): ScheduleItem[] {
    const resolved = [...schedule];
    
    // Check for overlapping times and resolve
    for (let i = 0; i < resolved.length - 1; i++) {
      const current = resolved[i];
      const next = resolved[i + 1];
      
      if (current.endTime > next.startTime) {
        // Adjust next activity start time
        resolved[i + 1] = {
          ...next,
          startTime: current.endTime,
          endTime: calculateEndTime(current.endTime, next.activity.duration)
        };
      }
    }

    return resolved;
  }

  private static recalculateTimes(schedule: ScheduleItem[]): ScheduleItem[] {
    if (schedule.length === 0) return schedule;

    const recalculated = [...schedule];
    let currentTime = recalculated[0].startTime;

    for (let i = 0; i < recalculated.length; i++) {
      const endTime = calculateEndTime(currentTime, recalculated[i].activity.duration);
      
      recalculated[i] = {
        ...recalculated[i],
        startTime: currentTime,
        endTime
      };

      // Add buffer time for next activity
      if (i < recalculated.length - 1) {
        currentTime = this.addMinutesToTime(endTime, 15);
      }
    }

    return recalculated;
  }

  private static calculateScheduleScore(schedule: ScheduleItem[], theme: PlanTheme): number {
    let score = 0;

    // Base score for number of activities
    score += schedule.length * 10;

    // Theme compatibility score
    schedule.forEach(item => {
      score += this.getThemeCompatibilityScore(item.activity, theme);
    });

    // Energy balance score
    score += this.calculateEnergyBalanceScore(schedule);

    // Time efficiency score
    score += this.calculateTimeEfficiencyScore(schedule);

    // Diversity score
    score += this.calculateDiversityScore(schedule);

    return Math.max(0, Math.min(100, score));
  }

  private static calculateEnergyBalanceScore(schedule: ScheduleItem[]): number {
    const energyLevels: number[] = schedule.map(item => {
      const highEnergyMoods = ['energetic', 'adventurous', 'social'];
      return highEnergyMoods.includes(item.activity.mood) ? 1 : 0;
    });

    if (energyLevels.length === 0) return 10;

    // Calculate variance in energy levels (lower variance = better balance)
    const mean = energyLevels.reduce((sum: number, level: number) => sum + level, 0) / energyLevels.length;
    const variance = energyLevels.reduce((sum: number, level: number) => sum + Math.pow(level - mean, 2), 0) / energyLevels.length;
    
    return Math.max(0, 10 - variance * 10);
  }

  private static calculateTimeEfficiencyScore(schedule: ScheduleItem[]): number {
    if (schedule.length < 2) return 10;

    const gaps = [];
    for (let i = 0; i < schedule.length - 1; i++) {
      const gap = this.calculateMinutesBetween(schedule[i].endTime, schedule[i + 1].startTime);
      gaps.push(gap);
    }

    // Prefer moderate gaps (15-30 minutes)
    const averageGap = gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length;
    const idealGap = 20;
    const gapScore = Math.max(0, 10 - Math.abs(averageGap - idealGap) * 0.5);

    return gapScore;
  }

  private static calculateDiversityScore(schedule: ScheduleItem[]): number {
    const categories = new Set(schedule.map(item => item.activity.category));
    const moods = new Set(schedule.map(item => item.activity.mood));
    
    return Math.min(10, (categories.size + moods.size) * 2);
  }

  private static generateSuggestions(schedule: ScheduleItem[], theme: PlanTheme): string[] {
    const suggestions: string[] = [];

    // Check for missing categories based on theme
    const categories = new Set(schedule.map(item => item.activity.category));
    const themeSuggestions = this.getThemeSuggestions(theme, categories);
    suggestions.push(...themeSuggestions);

    // Check energy balance
    const energyScore = this.calculateEnergyBalanceScore(schedule);
    if (energyScore < 5) {
      suggestions.push('Consider balancing high and low energy activities throughout the day');
    }

    // Check for long gaps
    if (schedule.length > 1) {
      for (let i = 0; i < schedule.length - 1; i++) {
        const gap = this.calculateMinutesBetween(schedule[i].endTime, schedule[i + 1].startTime);
        if (gap > 60) {
          suggestions.push(`Consider filling the ${gap}-minute gap between activities`);
        }
      }
    }

    return suggestions;
  }

  private static getThemeSuggestions(theme: PlanTheme, existingCategories: Set<string>): string[] {
    const themeRecommendations: Record<PlanTheme, string[]> = {
      lazy: ['relaxation', 'wellness', 'food'],
      adventurous: ['outdoor', 'creative', 'social'],
      family: ['social', 'food', 'entertainment'],
      romantic: ['food', 'entertainment', 'wellness'],
      productive: ['learning', 'creative', 'wellness'],
      social: ['social', 'entertainment', 'food'],
      wellness: ['wellness', 'relaxation', 'outdoor'],
      cultural: ['learning', 'entertainment', 'creative'],
      fitness: ['outdoor', 'wellness', 'social'],
      creative: ['creative', 'learning', 'entertainment']
    };

    const suggested = themeRecommendations[theme] || [];
    const missing = suggested.filter((category: string) => !existingCategories.has(category));
    
    return missing.map((category: string) => 
      `Consider adding ${category} activities to better match your ${theme} theme`
    );
  }

  private static detectConflicts(schedule: ScheduleItem[]): string[] {
    const conflicts: string[] = [];

    // Check for time overlaps
    for (let i = 0; i < schedule.length - 1; i++) {
      if (schedule[i].endTime > schedule[i + 1].startTime) {
        conflicts.push(`Time conflict between ${schedule[i].activity.name} and ${schedule[i + 1].activity.name}`);
      }
    }

    // Check for location conflicts (outdoor vs indoor with insufficient travel time)
    for (let i = 0; i < schedule.length - 1; i++) {
      const current = schedule[i];
      const next = schedule[i + 1];
      
      if (current.activity.isOutdoor !== next.activity.isOutdoor) {
        const gap = this.calculateMinutesBetween(current.endTime, next.startTime);
        if (gap < 30) {
          conflicts.push(`Insufficient travel time between ${current.activity.name} and ${next.activity.name}`);
        }
      }
    }

    return conflicts;
  }

  private static addMinutesToTime(time: string, minutes: number): string {
    const [hours, mins] = time.split(':').map(Number);
    const totalMinutes = hours * 60 + mins + minutes;
    const newHours = Math.floor(totalMinutes / 60) % 24;
    const newMins = totalMinutes % 60;
    
    return `${newHours.toString().padStart(2, '0')}:${newMins.toString().padStart(2, '0')}`;
  }

  private static calculateMinutesBetween(startTime: string, endTime: string): number {
    const [startHours, startMins] = startTime.split(':').map(Number);
    const [endHours, endMins] = endTime.split(':').map(Number);
    
    const startTotalMins = startHours * 60 + startMins;
    const endTotalMins = endHours * 60 + endMins;
    
    return endTotalMins - startTotalMins;
  }
}

// Machine Learning-inspired recommendation engine
export class RecommendationEngine {
  static generatePersonalizedRecommendations(
    userHistory: WeekendPlan[],
    currentPlan: WeekendPlan,
    allActivities: Activity[]
  ): Activity[] {
    // Analyze user preferences from history
    const preferences = this.analyzeUserPreferences(userHistory);
    
    // Score activities based on preferences and current plan
    const scoredActivities = allActivities.map(activity => ({
      activity,
      score: this.scoreActivityForUser(activity, preferences, currentPlan)
    }));

    // Return top recommendations
    return scoredActivities
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map(item => item.activity);
  }

  private static analyzeUserPreferences(history: WeekendPlan[]): UserPreferences {
    const preferences: UserPreferences = {
      categories: {},
      moods: {},
      themes: {},
      durations: {},
      costs: {},
      timeSlots: { morning: 0, afternoon: 0, evening: 0 }
    };

    history.forEach(plan => {
      // Theme preferences
      preferences.themes[plan.theme] = (preferences.themes[plan.theme] || 0) + 1;

      // Activity preferences
      [...plan.saturday, ...plan.sunday].forEach(item => {
        const activity = item.activity;
        
        preferences.categories[activity.category] = (preferences.categories[activity.category] || 0) + 1;
        preferences.moods[activity.mood] = (preferences.moods[activity.mood] || 0) + 1;
        preferences.durations[activity.duration] = (preferences.durations[activity.duration] || 0) + 1;
        preferences.costs[activity.cost] = (preferences.costs[activity.cost] || 0) + 1;

        // Time slot preferences
        const hour = parseInt(item.startTime.split(':')[0]);
        if (hour < 12) preferences.timeSlots.morning++;
        else if (hour < 18) preferences.timeSlots.afternoon++;
        else preferences.timeSlots.evening++;
      });
    });

    return preferences;
  }

  private static scoreActivityForUser(
    activity: Activity,
    preferences: UserPreferences,
    currentPlan: WeekendPlan
  ): number {
    let score = 0;

    // Category preference
    score += (preferences.categories[activity.category] || 0) * 3;

    // Mood preference
    score += (preferences.moods[activity.mood] || 0) * 2;

    // Duration preference
    score += (preferences.durations[activity.duration] || 0) * 1;

    // Cost preference
    score += (preferences.costs[activity.cost] || 0) * 1;

    // Theme compatibility
    score += SmartScheduler['getThemeCompatibilityScore'](activity, currentPlan.theme);

    // Diversity bonus (prefer activities not already in current plan)
    const existingCategories = [...currentPlan.saturday, ...currentPlan.sunday]
      .map(item => item.activity.category);
    if (!existingCategories.includes(activity.category)) {
      score += 5;
    }

    return score;
  }
}
