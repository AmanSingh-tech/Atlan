// Simplified Smart Recommendations service stub
import { Activity, ActivityCategory } from '../types';
import { activities } from '../data/activities';

export interface SmartRecommendationOptions {
  userLocation?: { latitude: number; longitude: number };
  preferences?: {
    favoriteCategories?: ActivityCategory[];
    budget?: 'free' | 'low' | 'medium' | 'high';
    radius?: number;
    includeEvents?: boolean;
    includeWeatherRecommendations?: boolean;
  };
  timeframe?: {
    saturday?: boolean;
    sunday?: boolean;
  };
}

export interface SmartRecommendationResult {
  activities: Activity[];
  recommendations: {
    mixed: Activity[];
    nearbyPlaces: Activity[];
    localEvents: Activity[];
    weatherBased: Activity[];
  };
  weather?: {
    saturday: { condition: string; temperature: number; precipitation: number };
    sunday: { condition: string; temperature: number; precipitation: number };
  };
  location: {
    displayName: string;
  };
  insights: {
    weatherSuitability: string;
    budgetFriendly: string;
    outdoorActivities: string;
    eventCount: string;
  };
}

class SmartRecommendationsService {
  async getSmartRecommendations(options: SmartRecommendationOptions): Promise<SmartRecommendationResult> {
    let filteredActivities = activities;
    
    if (options.preferences?.favoriteCategories?.length) {
      filteredActivities = activities.filter(activity => 
        options.preferences!.favoriteCategories!.includes(activity.category)
      );
    }

    const selectedActivities = filteredActivities.slice(0, 12);

    return {
      activities: selectedActivities,
      recommendations: {
        mixed: selectedActivities.slice(0, 4),
        nearbyPlaces: selectedActivities.slice(4, 7),
        localEvents: selectedActivities.slice(7, 9),
        weatherBased: selectedActivities.slice(9, 12)
      },
      weather: {
        saturday: { condition: 'sunny', temperature: 22, precipitation: 0 },
        sunday: { condition: 'cloudy', temperature: 20, precipitation: 10 }
      },
      location: {
        displayName: 'Your Location'
      },
      insights: {
        weatherSuitability: 'Great',
        budgetFriendly: '8',
        outdoorActivities: '5',
        eventCount: '3'
      }
    };
  }

  async refreshRecommendations(options: SmartRecommendationOptions): Promise<SmartRecommendationResult> {
    return this.getSmartRecommendations(options);
  }
}

export const smartRecommendationsService = new SmartRecommendationsService();
