export interface Activity {
  id: string;
  name: string;
  description: string;
  category: ActivityCategory;
  duration: number; // in hours
  icon: string;
  mood: Mood;
  isOutdoor: boolean;
  cost: CostLevel;
  energyLevel?: EnergyLevel;
  tags?: string[];
  rating?: number; // 1-5 stars
}

export interface ScheduleItem {
  id: string;
  activity: Activity;
  day: 'saturday' | 'sunday';
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  notes?: string;
  completed?: boolean;
  actualDuration?: number; // in hours
  userRating?: number; // 1-5 stars
}

export interface WeekendPlan {
  id: string;
  name: string;
  theme: PlanTheme;
  saturday: ScheduleItem[];
  sunday: ScheduleItem[];
  createdAt: Date;
  updatedAt: Date;
  mood?: WeekendMood;
  weather?: WeatherInfo;
  budget?: number;
  totalRating?: number;
  completionRate?: number;
  notes?: string;
}

export interface WeekendMood {
  overall: Mood;
  saturday: Mood;
  sunday: Mood;
  energyLevel: EnergyLevel;
  stressLevel: StressLevel;
  satisfaction: number; // 1-10
}

export interface WeatherInfo {
  saturday: {
    condition: WeatherCondition;
    temperature: number;
    precipitation: number;
  };
  sunday: {
    condition: WeatherCondition;
    temperature: number;
    precipitation: number;
  };
}

export interface UserPreferences {
  favoriteCategories: ActivityCategory[];
  preferredMoods: Mood[];
  budgetRange: CostLevel;
  energyPreference: EnergyLevel;
  outdoorPreference: boolean;
  timePreferences: {
    earlyBird: boolean; // prefers morning activities
    nightOwl: boolean; // prefers evening activities
  };
}

export interface AnalyticsData {
  totalPlansCreated: number;
  averageActivitiesPerDay: number;
  favoriteCategories: Record<ActivityCategory, number>;
  moodTrends: Record<Mood, number>;
  completionRates: {
    overall: number;
    byCategory: Record<ActivityCategory, number>;
    byMood: Mood;
  };
  timeSpent: Record<ActivityCategory, number>;
  satisfactionScores: number[];
}

export type ActivityCategory = 
  | 'food' 
  | 'outdoor' 
  | 'entertainment' 
  | 'wellness' 
  | 'social' 
  | 'creative' 
  | 'learning' 
  | 'relaxation'
  | 'fitness'
  | 'cultural'
  | 'adventure';

export type Mood = 
  | 'energetic' 
  | 'relaxed' 
  | 'happy' 
  | 'adventurous' 
  | 'peaceful' 
  | 'social' 
  | 'focused'
  | 'excited'
  | 'calm'
  | 'motivated';

export type EnergyLevel = 'low' | 'moderate' | 'high' | 'very-high';

export type StressLevel = 'low' | 'moderate' | 'high';

export type WeatherCondition = 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'windy';

export type CostLevel = 'free' | 'low' | 'medium' | 'high';

export type PlanTheme = 
  | 'lazy' 
  | 'adventurous' 
  | 'family' 
  | 'romantic' 
  | 'productive' 
  | 'social' 
  | 'wellness'
  | 'cultural'
  | 'fitness'
  | 'creative';

export interface DraggedItem {
  type: 'activity';
  activity: Activity;
}

export interface NotificationPreferences {
  enableReminders: boolean;
  reminderMinutes: number;
  enableDailyPlanning: boolean;
  enableWeatherAlerts: boolean;
  enableMoodTracking: boolean;
}
