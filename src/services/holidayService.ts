// Holiday detection service for long weekend planning
import { Activity, ActivityCategory } from '../types';

export interface Holiday {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD format
  type: 'federal' | 'regional' | 'cultural' | 'religious';
  description: string;
  category: string;
  traditions?: string[];
  suggestedActivities?: string[];
}

export interface LongWeekendPeriod {
  id: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  duration: number; // Number of days
  holidays: Holiday[];
  type: 'regular' | 'holiday' | 'extended';
  name: string;
}

// Comprehensive holiday database
const HOLIDAYS_2025: Holiday[] = [
  // Federal Holidays (US)
  {
    id: 'new-year-2025',
    name: "New Year's Day",
    date: '2025-01-01',
    type: 'federal',
    description: 'Celebration of the new calendar year',
    category: 'celebration',
    traditions: ['fireworks', 'resolutions', 'parties'],
    suggestedActivities: ['Indoor activities', 'Family gatherings', 'Reflection activities']
  },
  {
    id: 'mlk-day-2025',
    name: 'Martin Luther King Jr. Day',
    date: '2025-01-20',
    type: 'federal',
    description: 'Honoring civil rights leader Martin Luther King Jr.',
    category: 'commemoration',
    traditions: ['community service', 'educational events'],
    suggestedActivities: ['Volunteer work', 'Educational visits', 'Community events']
  },
  {
    id: 'presidents-day-2025',
    name: "Presidents' Day",
    date: '2025-02-17',
    type: 'federal',
    description: 'Honoring U.S. Presidents',
    category: 'commemoration',
    traditions: ['historical education', 'patriotic activities'],
    suggestedActivities: ['Museum visits', 'Historical sites', 'Educational activities']
  },
  {
    id: 'memorial-day-2025',
    name: 'Memorial Day',
    date: '2025-05-26',
    type: 'federal',
    description: 'Honoring military personnel who died in service',
    category: 'commemoration',
    traditions: ['parades', 'cemetery visits', 'barbecues'],
    suggestedActivities: ['Outdoor activities', 'Family gatherings', 'Memorial events']
  },
  {
    id: 'independence-day-2025',
    name: 'Independence Day',
    date: '2025-07-04',
    type: 'federal',
    description: 'Celebrating American independence',
    category: 'celebration',
    traditions: ['fireworks', 'barbecues', 'parades'],
    suggestedActivities: ['Fireworks shows', 'Barbecues', 'Outdoor activities', 'Parades']
  },
  {
    id: 'labor-day-2025',
    name: 'Labor Day',
    date: '2025-09-01',
    type: 'federal',
    description: 'Celebrating workers and labor movement',
    category: 'celebration',
    traditions: ['parades', 'barbecues', 'end of summer activities'],
    suggestedActivities: ['Outdoor activities', 'Family gatherings', 'Last summer trips']
  },
  {
    id: 'columbus-day-2025',
    name: 'Columbus Day',
    date: '2025-10-13',
    type: 'federal',
    description: 'Commemorating Christopher Columbus',
    category: 'commemoration',
    traditions: ['cultural events', 'educational activities'],
    suggestedActivities: ['Cultural activities', 'Educational visits', 'Historical exploration']
  },
  {
    id: 'veterans-day-2025',
    name: 'Veterans Day',
    date: '2025-11-11',
    type: 'federal',
    description: 'Honoring military veterans',
    category: 'commemoration',
    traditions: ['parades', 'ceremonies', 'veteran appreciation'],
    suggestedActivities: ['Memorial services', 'Community events', 'Veteran activities']
  },
  {
    id: 'thanksgiving-2025',
    name: 'Thanksgiving',
    date: '2025-11-27',
    type: 'federal',
    description: 'Giving thanks and family gatherings',
    category: 'celebration',
    traditions: ['family dinners', 'gratitude', 'football'],
    suggestedActivities: ['Family activities', 'Cooking', 'Gratitude activities', 'Sports']
  },
  {
    id: 'christmas-2025',
    name: 'Christmas',
    date: '2025-12-25',
    type: 'federal',
    description: 'Christian celebration of Jesus Christ\'s birth',
    category: 'religious',
    traditions: ['gift giving', 'family gatherings', 'religious services'],
    suggestedActivities: ['Family activities', 'Gift activities', 'Religious activities', 'Holiday traditions']
  },
  // Additional Cultural/Regional Holidays
  {
    id: 'valentines-2025',
    name: "Valentine's Day",
    date: '2025-02-14',
    type: 'cultural',
    description: 'Celebration of love and romance',
    category: 'celebration',
    traditions: ['romantic dinners', 'gift giving', 'flowers'],
    suggestedActivities: ['Romantic activities', 'Date ideas', 'Gift activities']
  },
  {
    id: 'st-patricks-2025',
    name: "St. Patrick's Day",
    date: '2025-03-17',
    type: 'cultural',
    description: 'Irish cultural celebration',
    category: 'cultural',
    traditions: ['parades', 'green attire', 'Irish music'],
    suggestedActivities: ['Cultural events', 'Parades', 'Irish activities', 'Music events']
  },
  {
    id: 'halloween-2025',
    name: 'Halloween',
    date: '2025-10-31',
    type: 'cultural',
    description: 'Spooky celebration with costumes and treats',
    category: 'celebration',
    traditions: ['costumes', 'trick-or-treating', 'scary activities'],
    suggestedActivities: ['Costume activities', 'Spooky events', 'Halloween parties', 'Trick-or-treating']
  }
];

export class HolidayService {
  private holidays: Holiday[];

  constructor() {
    this.holidays = HOLIDAYS_2025;
  }

  // Get holiday by date
  getHolidayByDate(date: string): Holiday | null {
    return this.holidays.find(holiday => holiday.date === date) || null;
  }

  // Check if a date is a holiday
  isHoliday(date: string): boolean {
    return this.holidays.some(holiday => holiday.date === date);
  }

  // Get holidays in a date range
  getHolidaysInRange(startDate: string, endDate: string): Holiday[] {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    return this.holidays.filter(holiday => {
      const holidayDate = new Date(holiday.date);
      return holidayDate >= start && holidayDate <= end;
    });
  }

  // Detect long weekends based on holidays and regular weekends
  detectLongWeekends(year: number = 2025): LongWeekendPeriod[] {
    const longWeekends: LongWeekendPeriod[] = [];
    
    // Get all Fridays and Mondays that are holidays
    const fridayMondayHolidays = this.holidays.filter(holiday => {
      const date = new Date(holiday.date);
      const dayOfWeek = date.getDay();
      return dayOfWeek === 1 || dayOfWeek === 5; // Monday = 1, Friday = 5
    });

    // Check each holiday for long weekend potential
    fridayMondayHolidays.forEach(holiday => {
      const holidayDate = new Date(holiday.date);
      const dayOfWeek = holidayDate.getDay();
      
      if (dayOfWeek === 1) { // Monday holiday
        // Weekend extends from Saturday to Monday
        const saturday = new Date(holidayDate);
        saturday.setDate(saturday.getDate() - 2);
        
        longWeekends.push({
          id: `long-weekend-${holiday.id}`,
          startDate: this.formatDate(saturday),
          endDate: holiday.date,
          duration: 3,
          holidays: [holiday],
          type: 'holiday',
          name: `${holiday.name} Long Weekend`
        });
      } else if (dayOfWeek === 5) { // Friday holiday
        // Weekend extends from Friday to Sunday
        const sunday = new Date(holidayDate);
        sunday.setDate(sunday.getDate() + 2);
        
        longWeekends.push({
          id: `long-weekend-${holiday.id}`,
          startDate: holiday.date,
          endDate: this.formatDate(sunday),
          duration: 3,
          holidays: [holiday],
          type: 'holiday',
          name: `${holiday.name} Long Weekend`
        });
      }
    });

    // Add special 4-day weekends (when holidays create 4-day periods)
    this.detectFourDayWeekends(year).forEach(weekend => {
      longWeekends.push(weekend);
    });

    return longWeekends.sort((a, b) => a.startDate.localeCompare(b.startDate));
  }

  // Detect 4-day weekends (special cases)
  private detectFourDayWeekends(_year: number): LongWeekendPeriod[] {
    const fourDayWeekends: LongWeekendPeriod[] = [];
    
    // Thanksgiving weekend (Thursday-Sunday)
    const thanksgiving = this.holidays.find(h => h.id === 'thanksgiving-2025');
    if (thanksgiving) {
      const sunday = new Date(thanksgiving.date);
      sunday.setDate(sunday.getDate() + 3);
      
      fourDayWeekends.push({
        id: 'thanksgiving-weekend',
        startDate: thanksgiving.date,
        endDate: this.formatDate(sunday),
        duration: 4,
        holidays: [thanksgiving],
        type: 'holiday',
        name: 'Thanksgiving Weekend'
      });
    }

    // Christmas/New Year extended weekends
    const christmas = this.holidays.find(h => h.id === 'christmas-2025');
    const newYear = this.holidays.find(h => h.id === 'new-year-2025');
    
    if (christmas && newYear) {
      // Check if they create an extended holiday period
      const christmasDate = new Date(christmas.date);
      const newYearDate = new Date(newYear.date);
      const daysBetween = Math.abs(newYearDate.getTime() - christmasDate.getTime()) / (1000 * 60 * 60 * 24);
      
      if (daysBetween <= 7) {
        fourDayWeekends.push({
          id: 'holiday-season-weekend',
          startDate: christmas.date,
          endDate: newYear.date,
          duration: Math.ceil(daysBetween) + 1,
          holidays: [christmas, newYear],
          type: 'holiday',
          name: 'Holiday Season Extended Weekend'
        });
      }
    }

    return fourDayWeekends;
  }

  // Get the current long weekend period (if any)
  getCurrentLongWeekend(): LongWeekendPeriod | null {
    const today = this.formatDate(new Date());
    const longWeekends = this.detectLongWeekends();
    
    return longWeekends.find(weekend => {
      return today >= weekend.startDate && today <= weekend.endDate;
    }) || null;
  }

  // Get the next upcoming long weekend
  getNextLongWeekend(): LongWeekendPeriod | null {
    const today = this.formatDate(new Date());
    const longWeekends = this.detectLongWeekends();
    
    return longWeekends.find(weekend => weekend.startDate > today) || null;
  }

  // Get holiday-themed activity suggestions
  getHolidayActivitySuggestions(holiday: Holiday): Activity[] {
    const baseActivities: Activity[] = [];
    
    // Generate activities based on holiday traditions and category
    if (holiday.suggestedActivities) {
      holiday.suggestedActivities.forEach((suggestion, index) => {
        baseActivities.push({
          id: `holiday-${holiday.id}-${index}`,
          name: suggestion,
          category: this.mapHolidayCategoryToActivityCategory(holiday.category),
          duration: 2, // 2 hours default
          description: `${suggestion} for ${holiday.name}`,
          icon: '🎉',
          mood: 'happy',
          isOutdoor: false,
          cost: 'medium',
          tags: [`holiday:${holiday.name.toLowerCase()}`, `type:${holiday.type}`],
          rating: 4.0
        });
      });
    }

    // Add tradition-based activities
    if (holiday.traditions) {
      holiday.traditions.forEach((tradition, index) => {
        baseActivities.push({
          id: `tradition-${holiday.id}-${index}`,
          name: tradition.charAt(0).toUpperCase() + tradition.slice(1),
          category: this.mapHolidayCategoryToActivityCategory(holiday.category),
          duration: 3, // 3 hours default
          description: `Traditional ${tradition} for ${holiday.name}`,
          icon: '🎭',
          mood: 'happy',
          isOutdoor: false,
          cost: 'medium',
          tags: [`holiday:${holiday.name.toLowerCase()}`, `type:${holiday.type}`, 'tradition'],
          rating: 4.2
        });
      });
    }

    return baseActivities;
  }

  // Get long weekend recommendations
  getLongWeekendRecommendations(weekend: LongWeekendPeriod): Activity[] {
    const recommendations: Activity[] = [];
    
    // Add holiday-specific activities
    weekend.holidays.forEach(holiday => {
      const holidayActivities = this.getHolidayActivitySuggestions(holiday);
      recommendations.push(...holidayActivities);
    });

    // Add duration-appropriate activities
    if (weekend.duration >= 3) {
      // Add travel activities for longer weekends
      recommendations.push(
        {
          id: 'long-weekend-travel',
          name: 'Weekend Getaway',
          category: 'adventure',
          duration: weekend.duration * 8, // Multiple days in hours
          description: `Perfect ${weekend.duration}-day trip for ${weekend.name}`,
          icon: '✈️',
          mood: 'adventurous',
          isOutdoor: true,
          cost: 'high',
          tags: ['travel', 'long-weekend', 'getaway'],
          rating: 4.5
        },
        {
          id: 'long-weekend-staycation',
          name: 'Local Staycation',
          category: 'relaxation',
          duration: weekend.duration * 6, // Multiple days in hours
          description: `Relaxing local activities for ${weekend.name}`,
          icon: '🏠',
          mood: 'peaceful',
          isOutdoor: false,
          cost: 'medium',
          tags: ['staycation', 'local', 'relaxation'],
          rating: 4.2
        }
      );
    }

    return recommendations;
  }

  // Helper method to map holiday categories to activity categories
  private mapHolidayCategoryToActivityCategory(holidayCategory: string): ActivityCategory {
    const mapping: { [key: string]: ActivityCategory } = {
      'celebration': 'entertainment',
      'commemoration': 'cultural',
      'religious': 'cultural',
      'cultural': 'cultural'
    };
    
    return mapping[holidayCategory] || 'entertainment';
  }

  // Format date to YYYY-MM-DD
  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  // Get all holidays
  getAllHolidays(): Holiday[] {
    return [...this.holidays];
  }

  // Add custom holiday
  addCustomHoliday(holiday: Holiday): void {
    this.holidays.push(holiday);
  }

  // Remove holiday
  removeHoliday(holidayId: string): void {
    this.holidays = this.holidays.filter(h => h.id !== holidayId);
  }
}

export const holidayService = new HolidayService();
