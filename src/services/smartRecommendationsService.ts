// Smart Recommendations service that integrates weather, places, events, and location
import { Activity, ActivityCategory, WeatherInfo } from '../types';
import { weatherService } from './weatherService';
import { placesService } from './placesService';
import { eventsService } from './eventsService';
import { locationService, LocationCoords } from './locationService';

export interface SmartRecommendationOptions {
  userLocation?: LocationCoords;
  preferences?: {
    favoriteCategories?: ActivityCategory[];
    budget?: 'free' | 'low' | 'medium' | 'high';
    radius?: number; // in kilometers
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
  weather?: WeatherInfo;
  location: {
    coords: LocationCoords;
    displayName?: string;
  };
  recommendations: {
    weatherBased: Activity[];
    nearbyPlaces: Activity[];
    localEvents: Activity[];
    mixed: Activity[];
  };
  insights: {
    weatherSuitability: string;
    budgetFriendly: number;
    outdoorActivities: number;
    eventCount: number;
  };
}

class SmartRecommendationsService {
  private readonly DEFAULT_RADIUS = 10; // 10km default radius

  async getSmartRecommendations(
    options: SmartRecommendationOptions = {}
  ): Promise<SmartRecommendationResult> {
    try {
      // Get user location
      const userLocation = options.userLocation || await locationService.getLocationWithFallback();
      
      // Get weather information
      const weather = options.preferences?.includeWeatherRecommendations !== false
        ? await weatherService.getWeekendWeather(userLocation.latitude, userLocation.longitude)
        : undefined;

      // Get location display name
      const locationName = await weatherService.getLocationFromCoords(
        userLocation.latitude, 
        userLocation.longitude
      );

      // Parallel API calls for better performance
      const [nearbyPlaces, localEvents] = await Promise.all([
        this.getNearbyPlacesRecommendations(userLocation, options),
        options.preferences?.includeEvents !== false
          ? this.getLocalEventsRecommendations(userLocation, options)
          : Promise.resolve([])
      ]);

      // Get weather-based recommendations
      const weatherBased = weather 
        ? this.getWeatherBasedRecommendations(weather, nearbyPlaces)
        : [];

      // Create mixed recommendations (best of all sources)
      const mixed = this.createMixedRecommendations(nearbyPlaces, localEvents, weatherBased, options);

      // Calculate insights
      const insights = this.calculateInsights(mixed, weather || undefined);

      return {
        activities: mixed,
        weather: weather || undefined,
        location: {
          coords: userLocation,
          displayName: locationName
        },
        recommendations: {
          weatherBased,
          nearbyPlaces,
          localEvents,
          mixed
        },
        insights
      };

    } catch (error) {
      console.error('Error getting smart recommendations:', error);
      return this.getFallbackRecommendations(options);
    }
  }

  private async getNearbyPlacesRecommendations(
    location: LocationCoords,
    options: SmartRecommendationOptions
  ): Promise<Activity[]> {
    const radius = (options.preferences?.radius || this.DEFAULT_RADIUS) * 1000; // Convert to meters
    
    if (options.preferences?.favoriteCategories?.length) {
      // Get recommendations for favorite categories
      const categoryPromises = options.preferences.favoriteCategories.map(category =>
        placesService.searchPlacesByCategory(location.latitude, location.longitude, category, radius)
      );
      
      const categoryResults = await Promise.all(categoryPromises);
      return categoryResults.flat().slice(0, 12);
    } else {
      // Get general location-based recommendations
      return placesService.getLocationBasedRecommendations(location.latitude, location.longitude);
    }
  }

  private async getLocalEventsRecommendations(
    location: LocationCoords,
    options: SmartRecommendationOptions
  ): Promise<Activity[]> {
    const radiusMiles = (options.preferences?.radius || this.DEFAULT_RADIUS) * 0.621371; // Convert km to miles
    
    if (options.timeframe?.saturday || options.timeframe?.sunday) {
      return eventsService.getWeekendEvents(location.latitude, location.longitude);
    } else {
      return eventsService.searchEventsByLocation(location.latitude, location.longitude, radiusMiles);
    }
  }

  private getWeatherBasedRecommendations(
    weather: WeatherInfo,
    availableActivities: Activity[]
  ): Activity[] {
    const saturdayWeather = weather.saturday;
    const sundayWeather = weather.sunday;
    
    // Get weather-appropriate categories for both days
    const saturdayCategories = weatherService.getWeatherActivitySuggestions(saturdayWeather);
    const sundayCategories = weatherService.getWeatherActivitySuggestions(sundayWeather);
    
    const allRecommendedCategories = [...new Set([...saturdayCategories, ...sundayCategories])];
    
    // Filter activities that match weather recommendations
    return availableActivities.filter(activity =>
      allRecommendedCategories.includes(activity.category)
    ).slice(0, 8);
  }

  private createMixedRecommendations(
    places: Activity[],
    events: Activity[],
    weatherBased: Activity[],
    options: SmartRecommendationOptions
  ): Activity[] {
    // Combine all activities
    const allActivities = [...places, ...events];
    
    // Apply budget filter if specified
    const budgetFiltered = options.preferences?.budget
      ? allActivities.filter(activity => {
          const budget = options.preferences!.budget!;
          if (budget === 'free') return activity.cost === 'free';
          if (budget === 'low') return ['free', 'low'].includes(activity.cost);
          if (budget === 'medium') return ['free', 'low', 'medium'].includes(activity.cost);
          return true; // 'high' includes all
        })
      : allActivities;

    // Score activities based on multiple factors
    const scoredActivities = budgetFiltered.map(activity => ({
      activity,
      score: this.calculateActivityScore(activity, weatherBased, options)
    }));

    // Sort by score and return top activities
    scoredActivities.sort((a, b) => b.score - a.score);
    
    // Ensure diversity in recommendations
    const diverseRecommendations = this.ensureCategoryDiversity(
      scoredActivities.map(item => item.activity)
    );

    return diverseRecommendations.slice(0, 15);
  }

  private calculateActivityScore(
    activity: Activity,
    weatherBased: Activity[],
    options: SmartRecommendationOptions
  ): number {
    let score = activity.rating || 3.0;

    // Boost score for weather-appropriate activities
    if (weatherBased.some(wb => wb.id === activity.id)) {
      score += 1.5;
    }

    // Boost score for favorite categories
    if (options.preferences?.favoriteCategories?.includes(activity.category)) {
      score += 1.0;
    }

    // Boost score for budget-appropriate activities
    if (options.preferences?.budget) {
      const budget = options.preferences.budget;
      if (budget === 'free' && activity.cost === 'free') score += 0.5;
      if (budget === 'low' && ['free', 'low'].includes(activity.cost)) score += 0.3;
    }

    // Boost score for events (they're time-sensitive)
    if (activity.id.startsWith('event_')) {
      score += 0.5;
    }

    return score;
  }

  private ensureCategoryDiversity(activities: Activity[]): Activity[] {
    const categoryCounts: Record<string, number> = {};
    const maxPerCategory = 3;
    
    return activities.filter(activity => {
      const category = activity.category;
      const currentCount = categoryCounts[category] || 0;
      
      if (currentCount < maxPerCategory) {
        categoryCounts[category] = currentCount + 1;
        return true;
      }
      
      return false;
    });
  }

  private calculateInsights(
    activities: Activity[],
    weather?: WeatherInfo
  ): SmartRecommendationResult['insights'] {
    const budgetFriendly = activities.filter(a => ['free', 'low'].includes(a.cost)).length;
    const outdoorActivities = activities.filter(a => a.isOutdoor).length;
    const eventCount = activities.filter(a => a.id.startsWith('event_')).length;
    
    let weatherSuitability = 'Good conditions for mixed activities';
    
    if (weather) {
      const avgTemp = (weather.saturday.temperature + weather.sunday.temperature) / 2;
      const maxPrecipitation = Math.max(weather.saturday.precipitation, weather.sunday.precipitation);
      
      if (avgTemp > 25 && maxPrecipitation < 20) {
        weatherSuitability = 'Perfect weather for outdoor activities!';
      } else if (maxPrecipitation > 60) {
        weatherSuitability = 'Rainy weekend - great for indoor activities';
      } else if (avgTemp < 5) {
        weatherSuitability = 'Cold weather - consider cozy indoor activities';
      }
    }

    return {
      weatherSuitability,
      budgetFriendly,
      outdoorActivities,
      eventCount
    };
  }

  private getFallbackRecommendations(_options: SmartRecommendationOptions): SmartRecommendationResult {
    // Fallback recommendations when APIs fail
    const fallbackActivities: Activity[] = [
      {
        id: 'fallback_1',
        name: 'Local Coffee Shop Visit',
        description: 'Discover a cozy local coffee shop in your area.',
        category: 'food',
        duration: 1,
        icon: '☕',
        mood: 'relaxed',
        isOutdoor: false,
        cost: 'low',
        rating: 4.0,
        tags: ['local', 'coffee', 'relaxation']
      },
      {
        id: 'fallback_2',
        name: 'Neighborhood Walk',
        description: 'Take a refreshing walk around your neighborhood.',
        category: 'outdoor',
        duration: 1,
        icon: '🚶',
        mood: 'peaceful',
        isOutdoor: true,
        cost: 'free',
        rating: 4.2,
        tags: ['walking', 'exercise', 'outdoor']
      },
      {
        id: 'fallback_3',
        name: 'Local Library Visit',
        description: 'Spend some quiet time reading at your local library.',
        category: 'learning',
        duration: 2,
        icon: '📚',
        mood: 'focused',
        isOutdoor: false,
        cost: 'free',
        rating: 4.1,
        tags: ['reading', 'quiet', 'learning']
      }
    ];

    return {
      activities: fallbackActivities,
      location: {
        coords: { latitude: 40.7128, longitude: -74.0060 }
      },
      recommendations: {
        weatherBased: [],
        nearbyPlaces: fallbackActivities,
        localEvents: [],
        mixed: fallbackActivities
      },
      insights: {
        weatherSuitability: 'Unable to get weather data',
        budgetFriendly: 2,
        outdoorActivities: 1,
        eventCount: 0
      }
    };
  }

  async refreshRecommendations(currentOptions: SmartRecommendationOptions): Promise<SmartRecommendationResult> {
    // Clear any cached data and get fresh recommendations
    return this.getSmartRecommendations({
      ...currentOptions,
      userLocation: await locationService.getCurrentLocation()
    });
  }
}

export const smartRecommendationsService = new SmartRecommendationsService();
