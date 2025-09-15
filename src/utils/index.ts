import { format, addMinutes, parse } from 'date-fns';
import { ScheduleItem } from '../types';

export const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9);
};

export const formatTime = (time: string): string => {
  try {
    const date = parse(time, 'HH:mm', new Date());
    return format(date, 'h:mm a');
  } catch {
    return time;
  }
};

export const addHoursToTime = (time: string, hours: number): string => {
  try {
    const date = parse(time, 'HH:mm', new Date());
    const newDate = addMinutes(date, hours * 60);
    return format(newDate, 'HH:mm');
  } catch {
    return time;
  }
};

export const calculateEndTime = (startTime: string, duration: number): string => {
  return addHoursToTime(startTime, duration);
};

export const isTimeSlotAvailable = (
  schedule: ScheduleItem[],
  startTime: string,
  duration: number,
  excludeId?: string
): boolean => {
  const endTime = calculateEndTime(startTime, duration);
  
  return !schedule.some(item => {
    if (excludeId && item.id === excludeId) return false;
    
    const itemStart = item.startTime;
    const itemEnd = item.endTime;
    
    // Check if times overlap
    return (
      (startTime >= itemStart && startTime < itemEnd) ||
      (endTime > itemStart && endTime <= itemEnd) ||
      (startTime <= itemStart && endTime >= itemEnd)
    );
  });
};

export const findNextAvailableTime = (
  schedule: ScheduleItem[],
  duration: number,
  preferredStart: string = '09:00'
): string => {
  let currentTime = preferredStart;
  const maxTime = '23:00';
  
  while (currentTime < maxTime) {
    if (isTimeSlotAvailable(schedule, currentTime, duration)) {
      return currentTime;
    }
    currentTime = addHoursToTime(currentTime, 0.5); // Check every 30 minutes
  }
  
  return preferredStart; // Fallback
};

export const sortScheduleByTime = (schedule: ScheduleItem[]): ScheduleItem[] => {
  return [...schedule].sort((a, b) => a.startTime.localeCompare(b.startTime));
};

export const getActivityCategoryColor = (category: string): string => {
  const colors: Record<string, string> = {
    food: '#FFF2E8',
    outdoor: '#E8F4FD',
    entertainment: '#F3E8FC',
    wellness: '#E8FCF8',
    social: '#FCE8F3',
    creative: '#FFF8E8',
    learning: '#E8F8F0',
    relaxation: '#F0F0F0'
  };
  return colors[category] || '#F5F5F5';
};

export const getMoodColor = (mood: string): string => {
  const colors: Record<string, string> = {
    energetic: '#FF6B6B',
    relaxed: '#4ECDC4',
    happy: '#FFE66D',
    adventurous: '#FF8E53',
    peaceful: '#95E1D3',
    social: '#A8E6CF',
    focused: '#88C0D0'
  };
  return colors[mood] || '#E0E0E0';
};

export const exportPlanAsText = (plan: any): string => {
  let text = `🎉 ${plan.name}\n`;
  text += `Theme: ${plan.theme}\n\n`;
  
  text += '📅 SATURDAY\n';
  text += '─'.repeat(20) + '\n';
  plan.saturday.forEach((item: ScheduleItem) => {
    text += `${formatTime(item.startTime)} - ${formatTime(item.endTime)}: ${item.activity.icon} ${item.activity.name}\n`;
  });
  
  text += '\n📅 SUNDAY\n';
  text += '─'.repeat(20) + '\n';
  plan.sunday.forEach((item: ScheduleItem) => {
    text += `${formatTime(item.startTime)} - ${formatTime(item.endTime)}: ${item.activity.icon} ${item.activity.name}\n`;
  });
  
  return text;
};

export const savePlanToStorage = (plan: any): void => {
  try {
    const existingPlans = JSON.parse(localStorage.getItem('weekendly-plans') || '[]');
    const updatedPlans = existingPlans.filter((p: any) => p.id !== plan.id);
    updatedPlans.push({
      ...plan,
      updatedAt: new Date().toISOString()
    });
    localStorage.setItem('weekendly-plans', JSON.stringify(updatedPlans));
  } catch (error) {
    console.error('Failed to save plan to storage:', error);
  }
};

export const loadPlansFromStorage = (): any[] => {
  try {
    return JSON.parse(localStorage.getItem('weekendly-plans') || '[]');
  } catch (error) {
    console.error('Failed to load plans from storage:', error);
    return [];
  }
};

export const deletePlanFromStorage = (planId: string): void => {
  try {
    const existingPlans = JSON.parse(localStorage.getItem('weekendly-plans') || '[]');
    const updatedPlans = existingPlans.filter((p: any) => p.id !== planId);
    localStorage.setItem('weekendly-plans', JSON.stringify(updatedPlans));
  } catch (error) {
    console.error('Failed to delete plan from storage:', error);
  }
};
