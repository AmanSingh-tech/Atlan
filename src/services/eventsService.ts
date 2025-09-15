// Minimal events service stub
import { Activity, ActivityCategory } from '../types';
import { LocationCoords } from './locationService';

export interface EventResult {
  id: string;
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  location: LocationCoords;
  address?: string;
  category: ActivityCategory;
  url?: string;
  price?: string;
  imageUrl?: string;
}

class EventsService {
  async searchEvents(
    _location: LocationCoords,
    _startDate: Date,
    _endDate: Date,
    _category?: ActivityCategory
  ): Promise<EventResult[]> {
    // Stub implementation - returns empty array
    return [];
  }

  async getEventDetails(_eventId: string): Promise<EventResult | null> {
    // Stub implementation - returns null
    return null;
  }

  convertEventToActivity(event: EventResult): Activity {
    // Stub implementation - converts event to basic activity
    return {
      id: event.id,
      name: event.title,
      category: event.category,
      description: event.description,
      duration: 3, // Default 3 hours
      icon: '🎉', // Default event icon
      mood: 'excited',
      isOutdoor: false,
      cost: 'medium',
      energyLevel: 'high',
      rating: 4.0
    };
  }
}

export const eventsService = new EventsService();
export default eventsService;
