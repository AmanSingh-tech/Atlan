import { ScheduleItem } from '../types';

interface CalendarEvent {
  summary: string;
  description: string;
  startDate: Date;
  endDate: Date;
  location?: string;
  category?: string;
}

export const exportToCalendar = (weekendPlan: {
  saturday: ScheduleItem[];
  sunday: ScheduleItem[];
}): string => {
  const events: CalendarEvent[] = [];
  
  // Get the upcoming weekend dates
  const now = new Date();
  const currentDay = now.getDay(); // 0 = Sunday, 6 = Saturday
  const daysUntilSaturday = currentDay === 0 ? 6 : 6 - currentDay;
  
  const saturday = new Date(now);
  saturday.setDate(now.getDate() + daysUntilSaturday);
  saturday.setHours(0, 0, 0, 0);
  
  const sunday = new Date(saturday);
  sunday.setDate(saturday.getDate() + 1);
  
  // Process Saturday activities
  weekendPlan.saturday.forEach((item) => {
    const startTime = parseTime(item.startTime || '09:00');
    const eventStart = new Date(saturday);
    eventStart.setHours(startTime.hours, startTime.minutes, 0, 0);
    
    const eventEnd = new Date(eventStart);
    eventEnd.setHours(eventStart.getHours() + item.activity.duration);
    
    events.push({
      summary: item.activity.name,
      description: `${item.activity.description}\n\nCategory: ${item.activity.category}\nMood: ${item.activity.mood}\nDuration: ${item.activity.duration} hours`,
      startDate: eventStart,
      endDate: eventEnd,
      category: item.activity.category
    });
  });
  
  // Process Sunday activities
  weekendPlan.sunday.forEach((item) => {
    const startTime = parseTime(item.startTime || '09:00');
    const eventStart = new Date(sunday);
    eventStart.setHours(startTime.hours, startTime.minutes, 0, 0);
    
    const eventEnd = new Date(eventStart);
    eventEnd.setHours(eventStart.getHours() + item.activity.duration);
    
    events.push({
      summary: item.activity.name,
      description: `${item.activity.description}\n\nCategory: ${item.activity.category}\nMood: ${item.activity.mood}\nDuration: ${item.activity.duration} hours`,
      startDate: eventStart,
      endDate: eventEnd,
      category: item.activity.category
    });
  });
  
  return generateICSContent(events);
};

const parseTime = (timeString: string): { hours: number; minutes: number } => {
  const [hours, minutes] = timeString.split(':').map(Number);
  return { hours, minutes };
};

const formatICSDate = (date: Date): string => {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
};

const generateICSContent = (events: CalendarEvent[]): string => {
  const icsLines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Weekendly//Weekend Planner//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH'
  ];
  
  events.forEach((event, index) => {
    const uid = `weekendly-${Date.now()}-${index}@weekendly.app`;
    const timestamp = formatICSDate(new Date());
    
    icsLines.push(
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${timestamp}`,
      `DTSTART:${formatICSDate(event.startDate)}`,
      `DTEND:${formatICSDate(event.endDate)}`,
      `SUMMARY:${escapeICSText(event.summary)}`,
      `DESCRIPTION:${escapeICSText(event.description)}`,
      `CATEGORIES:${event.category?.toUpperCase() || 'WEEKEND'}`,
      'STATUS:CONFIRMED',
      'TRANSP:OPAQUE',
      'END:VEVENT'
    );
  });
  
  icsLines.push('END:VCALENDAR');
  
  return icsLines.join('\r\n');
};

const escapeICSText = (text: string): string => {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '');
};

export const exportToGoogleCalendar = (weekendPlan: {
  saturday: ScheduleItem[];
  sunday: ScheduleItem[];
}): string => {
  const baseUrl = 'https://calendar.google.com/calendar/render?action=TEMPLATE';
  const params = new URLSearchParams();
  
  // For simplicity, we'll create a URL for the first activity
  // In a real app, you'd want to batch create multiple events
  const firstActivity = weekendPlan.saturday[0] || weekendPlan.sunday[0];
  
  if (firstActivity) {
    const now = new Date();
    const currentDay = now.getDay();
    const daysUntilSaturday = currentDay === 0 ? 6 : 6 - currentDay;
    
    const saturday = new Date(now);
    saturday.setDate(now.getDate() + daysUntilSaturday);
    
    const isFromSaturday = weekendPlan.saturday[0] === firstActivity;
    const eventDate = isFromSaturday ? saturday : new Date(saturday.getTime() + 24 * 60 * 60 * 1000);
    
    const startTime = parseTime(firstActivity.startTime || '09:00');
    eventDate.setHours(startTime.hours, startTime.minutes, 0, 0);
    
    const endDate = new Date(eventDate);
    endDate.setHours(eventDate.getHours() + firstActivity.activity.duration);
    
    params.set('text', firstActivity.activity.name);
    params.set('details', firstActivity.activity.description);
    params.set('dates', `${formatGoogleDate(eventDate)}/${formatGoogleDate(endDate)}`);
  }
  
  return `${baseUrl}&${params.toString()}`;
};

const formatGoogleDate = (date: Date): string => {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
};

export const exportToOutlook = (weekendPlan: {
  saturday: ScheduleItem[];
  sunday: ScheduleItem[];
}): string => {
  const baseUrl = 'https://outlook.live.com/calendar/0/deeplink/compose';
  const params = new URLSearchParams();
  
  const firstActivity = weekendPlan.saturday[0] || weekendPlan.sunday[0];
  
  if (firstActivity) {
    const now = new Date();
    const currentDay = now.getDay();
    const daysUntilSaturday = currentDay === 0 ? 6 : 6 - currentDay;
    
    const saturday = new Date(now);
    saturday.setDate(now.getDate() + daysUntilSaturday);
    
    const isFromSaturday = weekendPlan.saturday[0] === firstActivity;
    const eventDate = isFromSaturday ? saturday : new Date(saturday.getTime() + 24 * 60 * 60 * 1000);
    
    const startTime = parseTime(firstActivity.startTime || '09:00');
    eventDate.setHours(startTime.hours, startTime.minutes, 0, 0);
    
    const endDate = new Date(eventDate);
    endDate.setHours(eventDate.getHours() + firstActivity.activity.duration);
    
    params.set('subject', firstActivity.activity.name);
    params.set('body', firstActivity.activity.description);
    params.set('startdt', eventDate.toISOString());
    params.set('enddt', endDate.toISOString());
  }
  
  return `${baseUrl}?${params.toString()}`;
};
