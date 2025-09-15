// Minimal places service stub
import { Activity, ActivityCategory } from '../types';
import { LocationCoords } from './locationService';

export interface PlaceResult {
  id: string;
  name: string;
  category: ActivityCategory;
  description: string;
  rating?: number;
  priceLevel?: number;
  location: LocationCoords;
  address?: string;
  website?: string;
}

class PlacesService {
  async searchNearbyPlaces(
    _location: LocationCoords,
    _category?: ActivityCategory,
    _radius: number = 10000
  ): Promise<PlaceResult[]> {
    // Stub implementation - returns empty array
    return [];
  }

  async getPlaceDetails(_placeId: string): Promise<PlaceResult | null> {
    // Stub implementation - returns null
    return null;
  }

  convertPlaceToActivity(place: PlaceResult): Activity {
    // Stub implementation - converts place to basic activity
    return {
      id: place.id,
      name: place.name,
      category: place.category,
      description: place.description,
      duration: 2, // Default 2 hours
      icon: '📍', // Default location icon
      mood: 'happy',
      isOutdoor: true,
      cost: 'medium',
      energyLevel: 'moderate',
      rating: place.rating || 4.0
    };
  }
}

export const placesService = new PlacesService();
export default placesService;
