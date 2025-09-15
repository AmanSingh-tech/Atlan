import { Activity, WeekendPlan, ScheduleItem, PlanTheme } from '../types';
import { SmartScheduler } from './smartScheduler';

export interface WeatherContext {
  temperature: number;
  condition: 'sunny' | 'rainy' | 'cloudy' | 'snowy';
  windSpeed: number;
  humidity: number;
}

export interface LocationContext {
  latitude: number;
  longitude: number;
  city: string;
  nearbyVenues: string[];
}

export interface PersonalContext {
  age: number;
  interests: string[];
  fitnessLevel: 'low' | 'medium' | 'high';
  budgetRange: 'low' | 'medium' | 'high';
  socialPreference: 'solo' | 'small-group' | 'large-group';
}

export interface AIRecommendationOptions {
  weather?: WeatherContext;
  location?: LocationContext;
  personal?: PersonalContext;
  considerHistory?: boolean;
  diversityWeight?: number;
  seasonalAdjustment?: boolean;
}

export class AIRecommendationEngine {
  static generateIntelligentRecommendations(
    theme: PlanTheme,
    existingPlan: WeekendPlan,
    allActivities: Activity[],
    userHistory: WeekendPlan[] = [],
    options: AIRecommendationOptions = {}
  ): Activity[] {
    const {
      weather,
      location,
      personal,
      diversityWeight = 0.3,
      seasonalAdjustment = true
    } = options;

    // Score all activities with multiple factors
    const scoredActivities = allActivities.map(activity => ({
      activity,
      score: this.calculateComprehensiveScore(
        activity,
        theme,
        existingPlan,
        userHistory,
        weather,
        location,
        personal,
        diversityWeight,
        seasonalAdjustment
      )
    }));

    // Sort by score and return top recommendations
    return scoredActivities
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map(item => item.activity);
  }

  private static calculateComprehensiveScore(
    activity: Activity,
    theme: PlanTheme,
    existingPlan: WeekendPlan,
    userHistory: WeekendPlan[],
    weather?: WeatherContext,
    location?: LocationContext,
    personal?: PersonalContext,
    diversityWeight: number = 0.3,
    seasonalAdjustment: boolean = true
  ): number {
    let score = 0;

    // Base theme compatibility (40% weight)
    const themeScore = this.getThemeCompatibilityScore(activity, theme);
    score += themeScore * 0.4;

    // Weather appropriateness (20% weight)
    if (weather) {
      const weatherScore = this.getWeatherScore(activity, weather);
      score += weatherScore * 0.2;
    }

    // Personal preference alignment (15% weight)
    if (personal) {
      const personalScore = this.getPersonalScore(activity, personal);
      score += personalScore * 0.15;
    }

    // Diversity bonus/penalty (10% weight)
    const diversityScore = this.getDiversityScore(activity, existingPlan, diversityWeight);
    score += diversityScore * 0.1;

    // Historical preference (10% weight)
    if (userHistory.length > 0) {
      const historyScore = this.getHistoryScore(activity, userHistory);
      score += historyScore * 0.1;
    }

    // Seasonal adjustment (5% weight)
    if (seasonalAdjustment) {
      const seasonScore = this.getSeasonalScore(activity);
      score += seasonScore * 0.05;
    }

    // Location relevance bonus
    if (location) {
      const locationScore = this.getLocationScore(activity, location);
      score += locationScore * 0.05;
    }

    return Math.max(0, score);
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
        outdoor: 10, wellness: 9, social: 5, entertainment: 3,
        food: 2, creative: 2, learning: 2, relaxation: 1
      },
      creative: {
        creative: 10, learning: 8, entertainment: 6, social: 4,
        wellness: 3, food: 3, outdoor: 2, relaxation: 2
      }
    };

    return compatibility[theme]?.[activity.category] || 0;
  }

  private static getWeatherScore(activity: Activity, weather: WeatherContext): number {
    let score = 5; // Base score

    // Outdoor activities weather dependency
    if (activity.isOutdoor) {
      switch (weather.condition) {
        case 'sunny':
          score += 5;
          break;
        case 'cloudy':
          score += 2;
          break;
        case 'rainy':
          score -= 7;
          break;
        case 'snowy':
          // Some activities benefit from snow
          if (activity.category === 'outdoor' && 
              (activity.name.toLowerCase().includes('winter') || 
               activity.name.toLowerCase().includes('snow'))) {
            score += 3;
          } else {
            score -= 5;
          }
          break;
      }

      // Temperature considerations
      if (weather.temperature < 5) {
        score -= 3; // Very cold
      } else if (weather.temperature > 30) {
        score -= 2; // Very hot
      } else if (weather.temperature >= 15 && weather.temperature <= 25) {
        score += 2; // Perfect weather
      }

      // Wind considerations for certain activities
      if (weather.windSpeed > 20 && 
          (activity.name.toLowerCase().includes('picnic') || 
           activity.name.toLowerCase().includes('outdoor dining'))) {
        score -= 3;
      }
    } else {
      // Indoor activities benefit from bad weather
      if (weather.condition === 'rainy' || weather.condition === 'snowy') {
        score += 3;
      }
    }

    return Math.max(0, score);
  }

  private static getPersonalScore(activity: Activity, personal: PersonalContext): number {
    let score = 5;

    // Interest alignment
    const activityKeywords = activity.name.toLowerCase().split(' ');
    const interestMatches = personal.interests.filter(interest => 
      activityKeywords.some(keyword => 
        keyword.includes(interest.toLowerCase()) || 
        interest.toLowerCase().includes(keyword)
      )
    );
    score += interestMatches.length * 2;

    // Fitness level considerations
    const fitnessRequiredActivities = ['hiking', 'cycling', 'running', 'sports', 'climbing'];
    const isPhysical = fitnessRequiredActivities.some(term => 
      activity.name.toLowerCase().includes(term)
    );

    if (isPhysical) {
      switch (personal.fitnessLevel) {
        case 'high':
          score += 3;
          break;
        case 'medium':
          score += 1;
          break;
        case 'low':
          score -= 2;
          break;
      }
    }

    // Budget considerations
    const budgetMap = {
      'low': { free: 5, low: 2, medium: -2, high: -5 },
      'medium': { free: 3, low: 3, medium: 2, high: -1 },
      'high': { free: 1, low: 1, medium: 2, high: 3 }
    };
    score += budgetMap[personal.budgetRange][activity.cost] || 0;

    // Social preference alignment
    const socialActivities = ['party', 'group', 'class', 'meetup', 'festival'];
    const isSocial = socialActivities.some(term => 
      activity.name.toLowerCase().includes(term)
    );

    if (isSocial) {
      switch (personal.socialPreference) {
        case 'large-group':
          score += 3;
          break;
        case 'small-group':
          score += 1;
          break;
        case 'solo':
          score -= 3;
          break;
      }
    } else {
      // Solo-friendly activities
      if (personal.socialPreference === 'solo') {
        score += 2;
      }
    }

    return Math.max(0, score);
  }

  private static getDiversityScore(
    activity: Activity, 
    existingPlan: WeekendPlan, 
    diversityWeight: number
  ): number {
    const existingCategories = [...existingPlan.saturday, ...existingPlan.sunday]
      .map(item => item.activity.category);
    const existingMoods = [...existingPlan.saturday, ...existingPlan.sunday]
      .map(item => item.activity.mood);

    let diversityScore = 5;

    // Category diversity
    if (existingCategories.includes(activity.category)) {
      diversityScore -= 3 * diversityWeight;
    } else {
      diversityScore += 2 * diversityWeight;
    }

    // Mood diversity
    if (existingMoods.includes(activity.mood)) {
      diversityScore -= 2 * diversityWeight;
    } else {
      diversityScore += 1 * diversityWeight;
    }

    return diversityScore;
  }

  private static getHistoryScore(activity: Activity, userHistory: WeekendPlan[]): number {
    if (userHistory.length === 0) return 5;

    let occurrenceCount = 0;
    let recentOccurrences = 0;

    userHistory.forEach((plan, index) => {
      const planActivities = [...plan.saturday, ...plan.sunday];
      planActivities.forEach(item => {
        if (item.activity.id === activity.id) {
          occurrenceCount++;
          // Weight recent history more heavily
          if (index >= userHistory.length - 3) {
            recentOccurrences++;
          }
        }
      });
    });

    // Base preference score from historical frequency
    const preferenceScore = Math.min(5, occurrenceCount * 0.5);

    // Recency penalty to encourage trying new things
    const recencyPenalty = recentOccurrences * 2;

    return Math.max(0, preferenceScore - recencyPenalty + 3);
  }

  private static getSeasonalScore(activity: Activity): number {
    const currentMonth = new Date().getMonth(); // 0-11
    const season = this.getCurrentSeason(currentMonth);
    
    const seasonalBonuses = {
      spring: ['outdoor', 'wellness', 'creative'],
      summer: ['outdoor', 'social', 'entertainment'],
      fall: ['creative', 'food', 'learning'],
      winter: ['relaxation', 'entertainment', 'learning']
    };

    const seasonalCategories = seasonalBonuses[season] || [];
    
    if (seasonalCategories.includes(activity.category)) {
      return 3;
    }

    // Specific seasonal activity bonuses
    const activityName = activity.name.toLowerCase();
    const seasonalKeywords = {
      spring: ['garden', 'flower', 'park', 'walk'],
      summer: ['beach', 'pool', 'bbq', 'festival', 'outdoor'],
      fall: ['harvest', 'autumn', 'leaves', 'pumpkin'],
      winter: ['cozy', 'warm', 'indoor', 'hot chocolate', 'fire']
    };

    const keywords = seasonalKeywords[season] || [];
    const hasSeasonalKeyword = keywords.some(keyword => 
      activityName.includes(keyword)
    );

    return hasSeasonalKeyword ? 2 : 0;
  }

  private static getCurrentSeason(month: number): 'spring' | 'summer' | 'fall' | 'winter' {
    if (month >= 2 && month <= 4) return 'spring';
    if (month >= 5 && month <= 7) return 'summer';
    if (month >= 8 && month <= 10) return 'fall';
    return 'winter';
  }

  private static getLocationScore(activity: Activity, location: LocationContext): number {
    let score = 0;

    // Check if activity matches nearby venues
    const activityName = activity.name.toLowerCase();
    const hasNearbyVenue = location.nearbyVenues.some(venue => 
      activityName.includes(venue.toLowerCase()) || 
      venue.toLowerCase().includes(activityName.split(' ')[0])
    );

    if (hasNearbyVenue) {
      score += 3;
    }

    // Urban vs rural activity preferences
    const urbanActivities = ['museum', 'gallery', 'restaurant', 'shopping', 'theater'];
    const ruralActivities = ['hiking', 'nature', 'camping', 'wildlife', 'farm'];

    const isUrbanActivity = urbanActivities.some(term => 
      activityName.includes(term)
    );
    const isRuralActivity = ruralActivities.some(term => 
      activityName.includes(term)
    );

    // This is a simplified check - in reality you'd determine urban/rural from coordinates
    const isUrbanLocation = location.nearbyVenues.length > 10;

    if (isUrbanLocation && isUrbanActivity) {
      score += 2;
    } else if (!isUrbanLocation && isRuralActivity) {
      score += 2;
    }

    return score;
  }

  // Advanced recommendation features
  static generateTimeOptimizedSchedule(
    activities: Activity[],
    day: 'saturday' | 'sunday',
    preferences: {
      startTime?: string;
      endTime?: string;
      breakDuration?: number;
      maxActivitiesPerDay?: number;
    } = {}
  ): ScheduleItem[] {
    const {
      startTime = '09:00',
      endTime = '22:00',
      breakDuration = 15,
      maxActivitiesPerDay = 6
    } = preferences;

    // Calculate available time window
    const availableMinutes = this.calculateTimeDifference(startTime, endTime);
    
    // Select activities that fit within time constraints
    const feasibleActivities = this.selectFeasibleActivities(
      activities,
      availableMinutes,
      breakDuration,
      maxActivitiesPerDay
    );

    // Generate optimized schedule
    return SmartScheduler.generateOptimalSchedule(
      feasibleActivities,
      day,
      'balanced' as PlanTheme,
      {
        preferredStartTime: startTime,
        maxActivitiesPerDay,
        balanceEnergyLevels: true,
        avoidConflicts: true
      }
    ).schedule;
  }

  private static calculateTimeDifference(startTime: string, endTime: string): number {
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);
    
    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    
    return endMinutes - startMinutes;
  }

  private static selectFeasibleActivities(
    activities: Activity[],
    availableMinutes: number,
    breakDuration: number,
    maxActivities: number
  ): Activity[] {
    // Sort activities by value/time ratio
    const scoredActivities = activities.map(activity => ({
      activity,
      efficiency: this.calculateActivityEfficiency(activity)
    })).sort((a, b) => b.efficiency - a.efficiency);

    const selected: Activity[] = [];
    let usedMinutes = 0;

    for (const { activity } of scoredActivities) {
      const activityMinutes = activity.duration * 60;
      const totalMinutes = usedMinutes + activityMinutes + (selected.length * breakDuration);

      if (totalMinutes <= availableMinutes && selected.length < maxActivities) {
        selected.push(activity);
        usedMinutes += activityMinutes;
      }

      if (selected.length >= maxActivities) break;
    }

    return selected;
  }

  private static calculateActivityEfficiency(activity: Activity): number {
    // Base efficiency score
    let efficiency = 5;

    // Shorter activities can be more flexible
    if (activity.duration <= 1) efficiency += 3;
    else if (activity.duration <= 2) efficiency += 2;
    else if (activity.duration >= 4) efficiency -= 1;

    // Cost efficiency
    const costEfficiency = { free: 4, low: 3, medium: 2, high: 1 };
    efficiency += costEfficiency[activity.cost] || 0;

    // Mood energy efficiency
    const energyMoods = ['energetic', 'adventurous', 'happy'];
    if (energyMoods.includes(activity.mood)) {
      efficiency += 1;
    }

    return efficiency / activity.duration; // Efficiency per hour
  }
}
