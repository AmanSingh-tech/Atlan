// Events API integration service for discovering local events
import { Activity, ActivityCategory } from '../types';

interface EventbriteEvent {
  id: string;
  name: {
    text: string;
  };
  description: {
    text: string;
  };
  start: {
    utc: string;
    local: string;
  };
  end: {
    utc: string;
    local: string;
  };
  url: string;
  venue?: {
    name: string;
    address: {
      localized_area_display: string;
    };
  };
  ticket_availability?: {
    minimum_ticket_price?: {
      display: string;
    };
  };
  category_id?: string;
  subcategory_id?: string;
  logo?: {
    url: string;
  };
}

interface EventbriteResponse {
  events: EventbriteEvent[];
  pagination: {
    page_number: number;
    page_count: number;
    page_size: number;
    object_count: number;
  };
}

interface LocalEvent {
  id: string;
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  location: string;
  category: ActivityCategory;
  url?: string;
  price?: string;
  imageUrl?: string;
}

class EventsService {
  private eventbriteToken: string;
  private eventbriteBaseUrl: string;

  constructor() {
    this.eventbriteToken = import.meta.env.VITE_EVENTBRITE_API_KEY || 'demo_key';
    this.eventbriteBaseUrl = 'https://www.eventbriteapi.com/v3';
  }

  private mapEventCategoryToActivity(categoryId?: string): ActivityCategory {
    // Eventbrite category mapping
    const categoryMapping: Record<string, ActivityCategory> = {
      '101': 'creative', // Arts
      '102': 'social', // Business
      '103': 'food', // Food & Drink
      '104': 'wellness', // Health
      '105': 'learning', // Education
      '106': 'entertainment', // Entertainment
      '107': 'social', // Community
      '108': 'fitness', // Sports & Fitness
      '109': 'cultural', // Music
      '110': 'cultural', // Film & Media
      '111': 'creative', // Crafts
      '112': 'adventure', // Outdoors & Adventure
      '113': 'social', // Fashion
      '114': 'cultural', // Religion & Spirituality
      '115': 'social', // Family & Friends
      '116': 'learning', // Science & Technology
      '117': 'outdoor', // Seasonal
      '118': 'entertainment', // Performing Arts
      '119': 'cultural' // Cultural
    };

    return categoryMapping[categoryId || ''] || 'social';
  }

  private calculateDuration(startDate: Date, endDate: Date): number {
    const diffMs = endDate.getTime() - startDate.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);
    return Math.max(1, Math.min(8, Math.round(diffHours * 2) / 2)); // Round to nearest 0.5 hour, min 1, max 8
  }

  private convertEventToActivity(event: EventbriteEvent): Activity {
    const startDate = new Date(event.start.local);
    const endDate = new Date(event.end.local);
    const category = this.mapEventCategoryToActivity(event.category_id);
    const duration = this.calculateDuration(startDate, endDate);

    return {
      id: `event_${event.id}`,
      name: event.name.text,
      description: event.description?.text?.substring(0, 200) + '...' || 'Event details available on booking.',
      category,
      duration,
      icon: this.getIconForCategory(category),
      mood: this.getMoodForCategory(category),
      isOutdoor: this.isOutdoorCategory(category),
      cost: this.parseCostFromPrice(event.ticket_availability?.minimum_ticket_price?.display),
      rating: 4.0, // Default rating for events
      tags: ['event', 'local', category],
      energyLevel: this.getEnergyLevelForCategory(category)
    };
  }

  private getIconForCategory(category: ActivityCategory): string {
    const icons: Record<ActivityCategory, string> = {
      'food': '🍽️',
      'outdoor': '🌲',
      'entertainment': '🎭',
      'wellness': '🧘',
      'social': '👥',
      'creative': '🎨',
      'learning': '📚',
      'relaxation': '😌',
      'fitness': '💪',
      'cultural': '🎪',
      'adventure': '🚀'
    };
    
    return icons[category] || '🎫';
  }

  private getMoodForCategory(category: ActivityCategory) {
    const moods = {
      'food': 'happy' as const,
      'outdoor': 'energetic' as const,
      'entertainment': 'excited' as const,
      'wellness': 'peaceful' as const,
      'social': 'social' as const,
      'creative': 'focused' as const,
      'learning': 'motivated' as const,
      'relaxation': 'calm' as const,
      'fitness': 'energetic' as const,
      'cultural': 'excited' as const,
      'adventure': 'adventurous' as const
    };
    
    return moods[category] || 'happy';
  }

  private isOutdoorCategory(category: ActivityCategory): boolean {
    return ['outdoor', 'adventure', 'fitness'].includes(category);
  }

  private getEnergyLevelForCategory(category: ActivityCategory) {
    const energyLevels = {
      'food': 'moderate' as const,
      'outdoor': 'high' as const,
      'entertainment': 'moderate' as const,
      'wellness': 'low' as const,
      'social': 'moderate' as const,
      'creative': 'moderate' as const,
      'learning': 'low' as const,
      'relaxation': 'low' as const,
      'fitness': 'very-high' as const,
      'cultural': 'moderate' as const,
      'adventure': 'very-high' as const
    };
    
    return energyLevels[category] || 'moderate';
  }

  private parseCostFromPrice(priceDisplay?: string) {
    if (!priceDisplay) return 'medium' as const;
    
    const price = priceDisplay.toLowerCase();
    if (price.includes('free') || price.includes('$0')) {
      return 'free' as const;
    } else if (price.includes('$') && parseInt(price.replace(/[^0-9]/g, '')) < 20) {
      return 'low' as const;
    } else if (price.includes('$') && parseInt(price.replace(/[^0-9]/g, '')) < 50) {
      return 'medium' as const;
    } else {
      return 'high' as const;
    }
  }

  async searchEventsByLocation(
    lat: number,
    lon: number,
    radius: number = 25, // miles
    startDate?: Date,
    endDate?: Date
  ): Promise<Activity[]> {
    try {
      const start = startDate || new Date();
      const end = endDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days from now
      
      const params = new URLSearchParams({
        'location.latitude': lat.toString(),
        'location.longitude': lon.toString(),
        'location.within': `${radius}mi`,
        'start_date.range_start': start.toISOString(),
        'start_date.range_end': end.toISOString(),
        'sort_by': 'distance',
        'page_size': '20',
        'expand': 'venue,ticket_availability,category'
      });

      const response = await fetch(
        `${this.eventbriteBaseUrl}/events/search/?${params.toString()}`,
        {
          headers: {
            'Authorization': `Bearer ${this.eventbriteToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.ok) {
        throw new Error(`Eventbrite API request failed: ${response.status}`);
      }

      const data: EventbriteResponse = await response.json();
      
      return data.events
        .filter(event => {
          const eventDate = new Date(event.start.local);
          return eventDate > new Date(); // Only future events
        })
        .map(event => this.convertEventToActivity(event))
        .slice(0, 10); // Limit to 10 events

    } catch (error) {
      console.error('Error searching events:', error);
      return this.getFallbackEvents(); // Return sample events if API fails
    }
  }

  async getWeekendEvents(lat: number, lon: number): Promise<Activity[]> {
    const now = new Date();
    const currentDay = now.getDay(); // 0 = Sunday, 6 = Saturday
    const daysUntilSaturday = currentDay === 0 ? 6 : 6 - currentDay;
    
    const saturday = new Date(now);
    saturday.setDate(now.getDate() + daysUntilSaturday);
    saturday.setHours(0, 0, 0, 0);
    
    const sunday = new Date(saturday);
    sunday.setDate(saturday.getDate() + 1);
    sunday.setHours(23, 59, 59, 999);
    
    return this.searchEventsByLocation(lat, lon, 15, saturday, sunday);
  }

  private getFallbackEvents(): Activity[] {
    // Fallback events when API is not available
    return [
      {
        id: 'event_demo_1',
        name: 'Local Art Exhibition',
        description: 'Discover amazing local artists and their latest works.',
        category: 'cultural',
        duration: 2,
        icon: '🎨',
        mood: 'excited',
        isOutdoor: false,
        cost: 'low',
        rating: 4.2,
        tags: ['event', 'art', 'culture']
      },
      {
        id: 'event_demo_2',
        name: 'Weekend Farmers Market',
        description: 'Fresh local produce, artisanal foods, and live music.',
        category: 'food',
        duration: 1.5,
        icon: '🍅',
        mood: 'happy',
        isOutdoor: true,
        cost: 'medium',
        rating: 4.5,
        tags: ['event', 'food', 'outdoor']
      },
      {
        id: 'event_demo_3',
        name: 'Community Yoga Class',
        description: 'Relaxing outdoor yoga session in the park.',
        category: 'wellness',
        duration: 1,
        icon: '🧘',
        mood: 'peaceful',
        isOutdoor: true,
        cost: 'free',
        rating: 4.3,
        tags: ['event', 'wellness', 'yoga']
      }
    ];
  }
}

export const eventsService = new EventsService();
