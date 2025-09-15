import { describe, it, expect } from 'vitest';
import { generateId, formatTime, calculateEndTime, isTimeSlotAvailable } from '../utils';
import { ScheduleItem, Activity } from '../types';

describe('Utility Functions', () => {
  describe('generateId', () => {
    it('should generate a unique string ID', () => {
      const id1 = generateId();
      const id2 = generateId();
      
      expect(id1).toBeDefined();
      expect(typeof id1).toBe('string');
      expect(id1.length).toBeGreaterThan(0);
      expect(id1).not.toBe(id2);
    });
  });

  describe('formatTime', () => {
    it('should format 24-hour time to 12-hour format', () => {
      expect(formatTime('09:00')).toBe('9:00 AM');
      expect(formatTime('13:30')).toBe('1:30 PM');
      expect(formatTime('00:00')).toBe('12:00 AM');
      expect(formatTime('23:59')).toBe('11:59 PM');
    });

    it('should handle invalid time gracefully', () => {
      expect(formatTime('invalid')).toBe('invalid');
      expect(formatTime('')).toBe('');
    });
  });

  describe('calculateEndTime', () => {
    it('should correctly calculate end time from start time and duration', () => {
      expect(calculateEndTime('09:00', 2)).toBe('11:00');
      expect(calculateEndTime('14:30', 1.5)).toBe('16:00');
      expect(calculateEndTime('23:00', 1)).toBe('00:00');
    });
  });

  describe('isTimeSlotAvailable', () => {
    const mockActivity: Activity = {
      id: 'test-1',
      name: 'Test Activity',
      description: 'Test description',
      category: 'entertainment',
      duration: 2,
      icon: '🎬',
      mood: 'happy',
      isOutdoor: false,
      cost: 'medium'
    };

    const mockSchedule: ScheduleItem[] = [
      {
        id: 'item-1',
        activity: mockActivity,
        day: 'saturday',
        startTime: '10:00',
        endTime: '12:00'
      },
      {
        id: 'item-2',
        activity: mockActivity,
        day: 'saturday',
        startTime: '14:00',
        endTime: '16:00'
      }
    ];

    it('should return true for available time slots', () => {
      expect(isTimeSlotAvailable(mockSchedule, '08:00', 2)).toBe(true);
      expect(isTimeSlotAvailable(mockSchedule, '12:00', 2)).toBe(true);
      expect(isTimeSlotAvailable(mockSchedule, '16:00', 2)).toBe(true);
    });

    it('should return false for overlapping time slots', () => {
      expect(isTimeSlotAvailable(mockSchedule, '09:00', 2)).toBe(false);
      expect(isTimeSlotAvailable(mockSchedule, '11:00', 2)).toBe(false);
      expect(isTimeSlotAvailable(mockSchedule, '15:00', 2)).toBe(false);
    });

    it('should exclude specified item when checking availability', () => {
      expect(isTimeSlotAvailable(mockSchedule, '10:00', 2, 'item-1')).toBe(true);
      expect(isTimeSlotAvailable(mockSchedule, '14:00', 2, 'item-2')).toBe(true);
    });
  });
});
