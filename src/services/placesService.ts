// Places and Maps API integration service
import { Activity, ActivityCategory } from '../types';

interface PlaceResult {
  place_id: string;
  name: string;
  vicinity: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  rating?: number;
  price_level?: number;
  photos?: Array<{
    photo_reference: string;
  }>;
  types: string[];
  opening_hours?: {
    open_now: boolean;
  };
}

interface PlacesApiResponse {
  results: PlaceResult[];
  status: string;
  next_page_token?: string;
}

interface PlaceDetails {
  place_id: string;
  name: string;
  formatted_address: string;
  formatted_phone_number?: string;
  website?: string;
  rating?: number;
  reviews?: Array<{
    author_name: string;
    rating: number;
    text: string;
  }>;
  opening_hours?: {
    open_now: boolean;
    weekday_text: string[];
  };
  photos?: Array<{
    photo_reference: string;
  }>;
}

class PlacesService {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = import.meta.env.VITE_GOOGLE_PLACES_API_KEY || 'demo_key';
    this.baseUrl = 'https://maps.googleapis.com/maps/api/place';
  }

  private mapPlaceTypeToCategory(types: string[]): ActivityCategory {
    const typeMapping: Record<string, ActivityCategory> = {
      'restaurant': 'food',
      'food': 'food',
      'meal_takeaway': 'food',
      'cafe': 'food',
      'park': 'outdoor',
      'amusement_park': 'entertainment',
      'zoo': 'entertainment',
      'museum': 'cultural',
      'art_gallery': 'cultural',
      'movie_theater': 'entertainment',
      'gym': 'fitness',
      'spa': 'wellness',
      'shopping_mall': 'social',
      'tourist_attraction': 'cultural',
      'library': 'learning',
      'university': 'learning'
    };

    for (const type of types) {
      if (typeMapping[type]) {
        return typeMapping[type];
      }
    }

    return 'social'; // Default category
  }

  private generateActivityFromPlace(place: PlaceResult): Activity {
    const category = this.mapPlaceTypeToCategory(place.types);
    
    return {
      id: `place_${place.place_id}`,
      name: place.name,
      description: `Located at ${place.vicinity}. ${place.rating ? `Rated ${place.rating}/5 stars.` : ''}`,
      category,
      duration: this.getDefaultDurationForCategory(category),
      icon: this.getIconForCategory(category),
      mood: this.getMoodForCategory(category),
      isOutdoor: this.isOutdoorCategory(category),
      cost: this.mapPriceLevelToCost(place.price_level),
      rating: place.rating || 3.5,
      tags: place.types.slice(0, 3)
    };
  }

  private getDefaultDurationForCategory(category: ActivityCategory): number {
    const durations: Record<ActivityCategory, number> = {
      'food': 1.5,
      'outdoor': 3,
      'entertainment': 2.5,
      'wellness': 2,
      'social': 2,
      'creative': 2,
      'learning': 2,
      'relaxation': 1.5,
      'fitness': 1.5,
      'cultural': 2.5,
      'adventure': 4
    };
    
    return durations[category] || 2;
  }

  private getIconForCategory(category: ActivityCategory): string {
    const icons: Record<ActivityCategory, string> = {
      'food': '🍽️',
      'outdoor': '🌲',
      'entertainment': '🎬',
      'wellness': '🧘',
      'social': '👥',
      'creative': '🎨',
      'learning': '📚',
      'relaxation': '😌',
      'fitness': '💪',
      'cultural': '🏛️',
      'adventure': '🚀'
    };
    
    return icons[category] || '📍';
  }

  private getMoodForCategory(category: ActivityCategory) {
    const moods = {
      'food': 'happy' as const,
      'outdoor': 'energetic' as const,
      'entertainment': 'excited' as const,
      'wellness': 'peaceful' as const,
      'social': 'social' as const,
      'creative': 'focused' as const,
      'learning': 'focused' as const,
      'relaxation': 'peaceful' as const,
      'fitness': 'energetic' as const,
      'cultural': 'motivated' as const,
      'adventure': 'adventurous' as const
    };
    
    return moods[category] || 'happy';
  }

  private isOutdoorCategory(category: ActivityCategory): boolean {
    return ['outdoor', 'adventure', 'fitness'].includes(category);
  }

  private mapPriceLevelToCost(priceLevel?: number) {
    switch (priceLevel) {
      case 0:
        return 'free' as const;
      case 1:
        return 'low' as const;
      case 2:
        return 'medium' as const;
      case 3:
      case 4:
        return 'high' as const;
      default:
        return 'medium' as const;
    }
  }

  async searchNearbyPlaces(
    lat: number,
    lon: number,
    radius: number = 5000,
    type?: string
  ): Promise<Activity[]> {
    try {
      const typeParam = type ? `&type=${type}` : '';
      const response = await fetch(
        `${this.baseUrl}/nearbysearch/json?location=${lat},${lon}&radius=${radius}${typeParam}&key=${this.apiKey}`
      );
      
      if (!response.ok) {
        throw new Error('Places API request failed');
      }
      
      const data: PlacesApiResponse = await response.json();
      
      if (data.status !== 'OK') {
        console.warn('Places API returned status:', data.status);
        return [];
      }
      
      return data.results
        .filter(place => place.rating && place.rating > 3.5) // Filter for well-rated places
        .slice(0, 10) // Limit results
        .map(place => this.generateActivityFromPlace(place));
        
    } catch (error) {
      console.error('Error searching nearby places:', error);
      return [];
    }
  }

  async getPlaceDetails(placeId: string): Promise<PlaceDetails | null> {
    try {
      const response = await fetch(
        `${this.baseUrl}/details/json?place_id=${placeId}&fields=name,formatted_address,formatted_phone_number,website,rating,reviews,opening_hours,photos&key=${this.apiKey}`
      );
      
      if (!response.ok) {
        throw new Error('Place Details API request failed');
      }
      
      const data = await response.json();
      
      if (data.status !== 'OK') {
        console.warn('Place Details API returned status:', data.status);
        return null;
      }
      
      return data.result;
    } catch (error) {
      console.error('Error getting place details:', error);
      return null;
    }
  }

  async searchPlacesByCategory(
    lat: number,
    lon: number,
    category: ActivityCategory,
    radius: number = 5000
  ): Promise<Activity[]> {
    const categoryMapping: Record<ActivityCategory, string[]> = {
      'food': ['restaurant', 'cafe', 'meal_takeaway'],
      'outdoor': ['park', 'zoo', 'amusement_park'],
      'entertainment': ['movie_theater', 'bowling_alley', 'amusement_park'],
      'wellness': ['spa', 'gym', 'beauty_salon'],
      'social': ['shopping_mall', 'bar', 'night_club'],
      'creative': ['art_gallery', 'craft_store'],
      'learning': ['library', 'museum', 'university'],
      'relaxation': ['spa', 'park', 'beauty_salon'],
      'fitness': ['gym', 'stadium', 'park'],
      'cultural': ['museum', 'art_gallery', 'tourist_attraction'],
      'adventure': ['amusement_park', 'zoo', 'tourist_attraction']
    };

    const types = categoryMapping[category] || ['tourist_attraction'];
    const allResults: Activity[] = [];

    for (const type of types) {
      const results = await this.searchNearbyPlaces(lat, lon, radius, type);
      allResults.push(...results);
    }

    // Remove duplicates and return top results
    const uniqueResults = allResults.filter((activity, index, self) =>
      index === self.findIndex(a => a.id === activity.id)
    );

    return uniqueResults.slice(0, 8);
  }

  getLocationBasedRecommendations(lat: number, lon: number): Promise<Activity[]> {
    // Get a mix of different categories for diverse recommendations
    const categories: ActivityCategory[] = ['food', 'entertainment', 'cultural', 'outdoor'];
    const promises = categories.map(category => 
      this.searchPlacesByCategory(lat, lon, category, 3000)
    );

    return Promise.all(promises).then(results => {
      const allActivities = results.flat();
      return allActivities.slice(0, 12); // Return top 12 recommendations
    });
  }

  generateMapsUrl(lat: number, lon: number, placeName?: string): string {
    const query = placeName ? encodeURIComponent(placeName) : `${lat},${lon}`;
    return `https://www.google.com/maps/search/${query}`;
  }

  generateDirectionsUrl(fromLat: number, fromLon: number, toLat: number, toLon: number): string {
    return `https://www.google.com/maps/dir/${fromLat},${fromLon}/${toLat},${toLon}`;
  }
}

export const placesService = new PlacesService();
