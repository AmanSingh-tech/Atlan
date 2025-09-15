import { Activity, WeekendPlan } from '../types';

// Weather service integration
export class WeatherService {
  static async getWeatherForecast(_lat: number, _lon: number): Promise<any> {
    try {
      // Mock weather data for demo
      const mockWeather = {
        saturday: {
          temperature: 22,
          condition: 'sunny',
          humidity: 45,
          windSpeed: 10,
          precipitation: 0
        },
        sunday: {
          temperature: 19,
          condition: 'partly_cloudy',
          humidity: 60,
          windSpeed: 15,
          precipitation: 20
        }
      };
      
      return mockWeather;
    } catch (error) {
      console.error('Weather service error:', error);
      return null;
    }
  }
  
  static getWeatherBasedRecommendations(weather: any, activities: Activity[]): Activity[] {
    if (!weather) return [];
    
    const recommendations = [];
    
    // Saturday recommendations
    if (weather.saturday.condition === 'sunny' && weather.saturday.temperature > 20) {
      const outdoorActivities = activities.filter(a => a.isOutdoor && a.category === 'outdoor');
      recommendations.push(...outdoorActivities.slice(0, 2));
    }
    
    // Sunday recommendations
    if (weather.sunday.precipitation > 15) {
      const indoorActivities = activities.filter(a => !a.isOutdoor);
      recommendations.push(...indoorActivities.slice(0, 2));
    }
    
    return recommendations;
  }
}

// Location service for activity suggestions
export class LocationService {
  static async getUserLocation(): Promise<{lat: number, lon: number} | null> {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(null);
        return;
      }
      
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lon: position.coords.longitude
          });
        },
        () => {
          resolve(null);
        }
      );
    });
  }
  
  static async getNearbyEvents(_lat: number, _lon: number): Promise<any[]> {
    // Mock events data
    const mockEvents = [
      {
        id: 'event-1',
        name: 'Local Farmers Market',
        category: 'food',
        startTime: '09:00',
        duration: 2,
        location: 'Downtown Square',
        description: 'Fresh local produce and artisan goods'
      },
      {
        id: 'event-2',
        name: 'Art Gallery Opening',
        category: 'entertainment',
        startTime: '18:00',
        duration: 3,
        location: 'City Art Center',
        description: 'Contemporary art exhibition opening'
      },
      {
        id: 'event-3',
        name: 'Yoga in the Park',
        category: 'wellness',
        startTime: '08:00',
        duration: 1,
        location: 'Central Park',
        description: 'Free outdoor yoga session'
      }
    ];
    
    return mockEvents;
  }
}

// Calendar integration service
export class CalendarService {
  static exportToCalendar(plan: WeekendPlan): string {
    const events = [...plan.saturday, ...plan.sunday];
    
    let icalContent = 'BEGIN:VCALENDAR\n';
    icalContent += 'VERSION:2.0\n';
    icalContent += 'PRODID:-//Weekendly//Weekend Planner//EN\n';
    icalContent += 'CALSCALE:GREGORIAN\n';
    
    events.forEach((event, index) => {
      const startDate = this.getEventDate(event.day, event.startTime);
      const endDate = this.getEventDate(event.day, event.endTime);
      
      icalContent += 'BEGIN:VEVENT\n';
      icalContent += `UID:weekendly-${plan.id}-${index}@weekendly.app\n`;
      icalContent += `DTSTART:${startDate}\n`;
      icalContent += `DTEND:${endDate}\n`;
      icalContent += `SUMMARY:${event.activity.name}\n`;
      icalContent += `DESCRIPTION:${event.activity.description}\n`;
      icalContent += `CATEGORIES:${event.activity.category}\n`;
      icalContent += 'END:VEVENT\n';
    });
    
    icalContent += 'END:VCALENDAR';
    
    return icalContent;
  }
  
  private static getEventDate(day: 'saturday' | 'sunday', time: string): string {
    const now = new Date();
    const currentDay = now.getDay();
    
    // Calculate days until next weekend
    let daysUntilSaturday = 6 - currentDay;
    if (currentDay === 6) daysUntilSaturday = 0; // Today is Saturday
    if (currentDay === 0) daysUntilSaturday = 6; // Today is Sunday
    
    const targetDate = new Date(now);
    targetDate.setDate(now.getDate() + daysUntilSaturday + (day === 'sunday' ? 1 : 0));
    
    const [hours, minutes] = time.split(':');
    targetDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    
    return targetDate.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  }
  
  static createGoogleCalendarUrl(plan: WeekendPlan): string {
    const events = [...plan.saturday, ...plan.sunday];
    const baseUrl = 'https://calendar.google.com/calendar/render?action=TEMPLATE';
    
    if (events.length === 0) return '';
    
    const firstEvent = events[0];
    const startDate = this.getEventDate(firstEvent.day, firstEvent.startTime);
    const endDate = this.getEventDate(firstEvent.day, firstEvent.endTime);
    
    const params = new URLSearchParams({
      text: `${plan.name} - ${firstEvent.activity.name}`,
      dates: `${startDate}/${endDate}`,
      details: `Weekend plan: ${plan.name}\n\nActivities:\n${events.map(e => `• ${e.activity.name} (${e.startTime}-${e.endTime})`).join('\n')}`,
      location: 'Various locations'
    });
    
    return `${baseUrl}&${params.toString()}`;
  }
}

// Backup and sync service
export class BackupService {
  static async exportData(): Promise<string> {
    const plans = JSON.parse(localStorage.getItem('weekendly-plans') || '[]');
    const analytics = JSON.parse(localStorage.getItem('weekendly-analytics') || '[]');
    const preferences = JSON.parse(localStorage.getItem('weekendly-preferences') || '{}');
    
    const exportData = {
      version: '1.0',
      timestamp: new Date().toISOString(),
      data: {
        plans,
        analytics,
        preferences
      }
    };
    
    return JSON.stringify(exportData, null, 2);
  }
  
  static async importData(jsonData: string): Promise<boolean> {
    try {
      const importData = JSON.parse(jsonData);
      
      if (!importData.version || !importData.data) {
        throw new Error('Invalid backup format');
      }
      
      // Validate data structure
      if (importData.data.plans) {
        localStorage.setItem('weekendly-plans', JSON.stringify(importData.data.plans));
      }
      
      if (importData.data.analytics) {
        localStorage.setItem('weekendly-analytics', JSON.stringify(importData.data.analytics));
      }
      
      if (importData.data.preferences) {
        localStorage.setItem('weekendly-preferences', JSON.stringify(importData.data.preferences));
      }
      
      return true;
    } catch (error) {
      console.error('Import failed:', error);
      return false;
    }
  }
  
  static downloadBackup(): void {
    this.exportData().then(data => {
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      
      link.href = url;
      link.download = `weekendly-backup-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      
      URL.revokeObjectURL(url);
    });
  }
}

// Offline storage service
export class OfflineService {
  private static readonly DB_NAME = 'WeekendlyDB';
  private static readonly DB_VERSION = 1;
  
  static async initDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        if (!db.objectStoreNames.contains('plans')) {
          const planStore = db.createObjectStore('plans', { keyPath: 'id' });
          planStore.createIndex('theme', 'theme', { unique: false });
          planStore.createIndex('createdAt', 'createdAt', { unique: false });
        }
        
        if (!db.objectStoreNames.contains('activities')) {
          const activityStore = db.createObjectStore('activities', { keyPath: 'id' });
          activityStore.createIndex('category', 'category', { unique: false });
        }
        
        if (!db.objectStoreNames.contains('analytics')) {
          db.createObjectStore('analytics', { keyPath: 'id', autoIncrement: true });
        }
      };
    });
  }
  
  static async savePlanOffline(plan: WeekendPlan): Promise<void> {
    const db = await this.initDB();
    const transaction = db.transaction(['plans'], 'readwrite');
    const store = transaction.objectStore('plans');
    
    await store.put(plan);
  }
  
  static async getPlansOffline(): Promise<WeekendPlan[]> {
    const db = await this.initDB();
    const transaction = db.transaction(['plans'], 'readonly');
    const store = transaction.objectStore('plans');
    
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }
  
  static async syncWithLocalStorage(): Promise<void> {
    try {
      const offlinePlans = await this.getPlansOffline();
      const localPlans = JSON.parse(localStorage.getItem('weekendly-plans') || '[]');
      
      // Merge plans (offline takes precedence for conflicts)
      const mergedPlans = [...offlinePlans];
      localPlans.forEach((localPlan: WeekendPlan) => {
        if (!offlinePlans.find(p => p.id === localPlan.id)) {
          mergedPlans.push(localPlan);
        }
      });
      
      // Update both storages
      localStorage.setItem('weekendly-plans', JSON.stringify(mergedPlans));
      
      for (const plan of mergedPlans) {
        await this.savePlanOffline(plan);
      }
    } catch (error) {
      console.error('Sync failed:', error);
    }
  }
}
