import { WeekendPlan, ScheduleItem, Activity } from '../types';

export interface NotificationSettings {
  reminders: boolean;
  weatherAlerts: boolean;
  trafficUpdates: boolean;
  recommendations: boolean;
  achievementBadges: boolean;
}

export interface AnalyticsData {
  planningStreak: number;
  completedActivities: number;
  favoriteCategories: string[];
  averageRating: number;
  timeSpentPlanning: number;
  goalProgress: Record<string, number>;
  weeklyStats: WeeklyStats;
  monthlyTrends: MonthlyTrends;
}

export interface WeeklyStats {
  activitiesCompleted: number;
  categoriesExplored: number;
  outdoorTime: number;
  socialActivities: number;
  budgetSpent: number;
  wellnessActivities: number;
}

export interface MonthlyTrends {
  mostActiveWeekend: string;
  preferredTheme: string;
  activityGrowth: number;
  satisfactionTrend: 'increasing' | 'stable' | 'decreasing';
  diversityScore: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'planning' | 'completion' | 'exploration' | 'social' | 'wellness';
  unlockedAt: Date;
  progress?: number;
  maxProgress?: number;
}

export interface SmartNotification {
  id: string;
  type: 'reminder' | 'weather' | 'traffic' | 'recommendation' | 'achievement';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high';
  scheduledFor: Date;
  actions?: Array<{
    label: string;
    action: string;
  }>;
  data?: any;
}

export class IntelligentNotificationService {
  private static readonly STORAGE_KEY = 'weekend_planner_notifications';
  private static readonly SETTINGS_KEY = 'notification_settings';

  static async scheduleSmartNotifications(plan: WeekendPlan): Promise<void> {
    const settings = this.getNotificationSettings();
    const notifications: SmartNotification[] = [];

    if (settings.reminders) {
      notifications.push(...this.generateReminderNotifications(plan));
    }

    if (settings.weatherAlerts) {
      notifications.push(...await this.generateWeatherNotifications(plan));
    }

    if (settings.trafficUpdates) {
      notifications.push(...this.generateTrafficNotifications(plan));
    }

    if (settings.recommendations) {
      notifications.push(...this.generateRecommendationNotifications(plan));
    }

    this.saveNotifications(notifications);
    this.scheduleSystemNotifications(notifications);
  }

  private static generateReminderNotifications(plan: WeekendPlan): SmartNotification[] {
    const notifications: SmartNotification[] = [];
    const allActivities = [...plan.saturday, ...plan.sunday];

    allActivities.forEach((item) => {
      // Preparation reminder (30 minutes before)
      const prepTime = new Date();
      const [hours, minutes] = item.startTime.split(':').map(Number);
      prepTime.setHours(hours, minutes - 30, 0, 0);

      if (item.day === 'sunday') {
        prepTime.setDate(prepTime.getDate() + 1);
      }

      notifications.push({
        id: `prep_${item.id}`,
        type: 'reminder',
        title: `Get ready for ${item.activity.name}`,
        message: this.generatePreparationMessage(item.activity),
        priority: 'medium',
        scheduledFor: prepTime,
        actions: [
          { label: 'Mark as Ready', action: 'mark_ready' },
          { label: 'Postpone', action: 'postpone' }
        ],
        data: { activityId: item.id, type: 'preparation' }
      });

      // Activity start reminder (5 minutes before)
      const startTime = new Date();
      startTime.setHours(hours, minutes - 5, 0, 0);
      if (item.day === 'sunday') {
        startTime.setDate(startTime.getDate() + 1);
      }

      notifications.push({
        id: `start_${item.id}`,
        type: 'reminder',
        title: `Time for ${item.activity.name}!`,
        message: `Your activity starts in 5 minutes at ${item.startTime}`,
        priority: 'high',
        scheduledFor: startTime,
        actions: [
          { label: 'Start Activity', action: 'start_activity' },
          { label: 'Need More Time', action: 'delay' }
        ],
        data: { activityId: item.id, type: 'start' }
      });
    });

    return notifications;
  }

  private static async generateWeatherNotifications(plan: WeekendPlan): Promise<SmartNotification[]> {
    const notifications: SmartNotification[] = [];
    
    // This would typically fetch real weather data
    const weatherData = await this.fetchWeatherForecast();
    
    const outdoorActivities = [...plan.saturday, ...plan.sunday]
      .filter(item => item.activity.isOutdoor);

    if (weatherData.hasAlerts && outdoorActivities.length > 0) {
      notifications.push({
        id: 'weather_alert',
        type: 'weather',
        title: 'Weather Alert for Your Outdoor Activities',
        message: `${weatherData.alert} Consider indoor alternatives or reschedule outdoor activities.`,
        priority: 'high',
        scheduledFor: new Date(Date.now() + 1000 * 60 * 60), // 1 hour from now
        actions: [
          { label: 'View Alternatives', action: 'show_indoor_alternatives' },
          { label: 'Reschedule', action: 'reschedule_activity' }
        ],
        data: { affectedActivities: outdoorActivities.map(item => item.id) }
      });
    }

    return notifications;
  }

  private static generateTrafficNotifications(plan: WeekendPlan): SmartNotification[] {
    const notifications: SmartNotification[] = [];
    
    // For activities that likely require travel
    const travelActivities = [...plan.saturday, ...plan.sunday]
      .filter(item => this.requiresTravel(item.activity));

    travelActivities.forEach(item => {
      const departureTime = new Date();
      const [hours, minutes] = item.startTime.split(':').map(Number);
      departureTime.setHours(hours, minutes - 45, 0, 0); // 45 minutes before

      if (item.day === 'sunday') {
        departureTime.setDate(departureTime.getDate() + 1);
      }

      notifications.push({
        id: `traffic_${item.id}`,
        type: 'traffic',
        title: `Traffic Update for ${item.activity.name}`,
        message: 'Check traffic conditions before leaving. Allow extra time for travel.',
        priority: 'medium',
        scheduledFor: departureTime,
        actions: [
          { label: 'Check Route', action: 'check_traffic' },
          { label: 'Leave Now', action: 'start_navigation' }
        ],
        data: { activityId: item.id, destination: item.activity.name }
      });
    });

    return notifications;
  }

  private static generateRecommendationNotifications(_plan: WeekendPlan): SmartNotification[] {
    const notifications: SmartNotification[] = [];
    
    // Evening reflection prompt
    const reflectionTime = new Date();
    reflectionTime.setHours(21, 0, 0, 0);

    notifications.push({
      id: 'evening_reflection',
      type: 'recommendation',
      title: 'How was your weekend?',
      message: 'Share your experience and get personalized recommendations for next weekend!',
      priority: 'low',
      scheduledFor: reflectionTime,
      actions: [
        { label: 'Rate Activities', action: 'rate_activities' },
        { label: 'Plan Next Weekend', action: 'start_new_plan' }
      ]
    });

    return notifications;
  }

  private static generatePreparationMessage(activity: Activity): string {
    const preparations: Record<string, string> = {
      'outdoor': 'Check the weather and dress appropriately. Don\'t forget sunscreen!',
      'food': 'Check your reservation if you have one. Consider bringing a backup snack.',
      'wellness': 'Bring comfortable clothes and a water bottle.',
      'social': 'Confirm with your companions and check the meeting location.',
      'creative': 'Gather any materials you might need for the activity.',
      'entertainment': 'Check showtimes and book tickets if needed.',
      'learning': 'Bring a notebook and pen. Consider preparing questions.',
      'relaxation': 'Set up a comfortable space and turn off notifications.',
      'fitness': 'Bring workout clothes and water. Consider warming up beforehand.'
    };

    return preparations[activity.category] || 'Get ready and have fun!';
  }

  private static requiresTravel(activity: Activity): boolean {
    const localKeywords = ['home', 'local', 'nearby', 'walk'];
    const activityName = activity.name.toLowerCase();
    
    return !localKeywords.some(keyword => activityName.includes(keyword));
  }

  private static async fetchWeatherForecast(): Promise<any> {
    // Mock weather data - in real implementation, this would call a weather API
    return {
      hasAlerts: Math.random() > 0.7,
      alert: 'Heavy rain expected this weekend',
      temperature: 22,
      conditions: ['partly cloudy', 'light rain']
    };
  }

  private static getNotificationSettings(): NotificationSettings {
    const stored = localStorage.getItem(this.SETTINGS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }

    // Default settings
    return {
      reminders: true,
      weatherAlerts: true,
      trafficUpdates: true,
      recommendations: true,
      achievementBadges: true
    };
  }

  private static saveNotifications(notifications: SmartNotification[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(notifications));
  }

  private static scheduleSystemNotifications(notifications: SmartNotification[]): void {
    // In a real implementation, this would schedule actual system notifications
    notifications.forEach(notification => {
      const delay = notification.scheduledFor.getTime() - Date.now();
      if (delay > 0) {
        setTimeout(() => {
          this.showNotification(notification);
        }, delay);
      }
    });
  }

  private static showNotification(notification: SmartNotification): void {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/vite.svg',
        tag: notification.id
      });
    }
  }

  static requestNotificationPermission(): void {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }
}

export class AdvancedAnalyticsService {
  private static readonly ANALYTICS_KEY = 'weekend_planner_analytics';
  private static readonly ACHIEVEMENTS_KEY = 'weekend_planner_achievements';

  static trackPlanCompletion(_plan: WeekendPlan, completedActivities: ScheduleItem[]): void {
    const analytics = this.getAnalyticsData();
    
    // Update completion stats
    analytics.completedActivities += completedActivities.length;
    
    // Update category preferences
    completedActivities.forEach(item => {
      const category = item.activity.category;
      if (!analytics.favoriteCategories.includes(category)) {
        analytics.favoriteCategories.push(category);
      }
    });

    // Update weekly stats
    analytics.weeklyStats.activitiesCompleted += completedActivities.length;
    analytics.weeklyStats.categoriesExplored = new Set(
      completedActivities.map(item => item.activity.category)
    ).size;

    analytics.weeklyStats.outdoorTime += completedActivities
      .filter(item => item.activity.isOutdoor)
      .reduce((total, item) => total + item.activity.duration, 0);

    analytics.weeklyStats.socialActivities += completedActivities
      .filter(item => item.activity.category === 'social').length;

    this.saveAnalyticsData(analytics);
    this.checkForAchievements(analytics);
  }

  static generateInsights(analytics: AnalyticsData): string[] {
    const insights: string[] = [];

    // Planning consistency insight
    if (analytics.planningStreak >= 4) {
      insights.push(`🔥 Amazing! You've planned ${analytics.planningStreak} weekends in a row!`);
    }

    // Category diversity insight
    if (analytics.favoriteCategories.length >= 5) {
      insights.push(`🌟 You're exploring diverse activities! You've tried ${analytics.favoriteCategories.length} different categories.`);
    }

    // Completion rate insight
    const completionRate = analytics.weeklyStats.activitiesCompleted / 
      (analytics.weeklyStats.activitiesCompleted + 2); // rough estimate
    if (completionRate > 0.8) {
      insights.push(`✅ Excellent follow-through! You complete most of your planned activities.`);
    }

    // Outdoor activity insight
    if (analytics.weeklyStats.outdoorTime > 4) {
      insights.push(`🌳 Great outdoor enthusiasm! You spent ${analytics.weeklyStats.outdoorTime} hours outdoors this week.`);
    }

    // Social engagement insight
    if (analytics.weeklyStats.socialActivities >= 3) {
      insights.push(`👥 You're quite social! ${analytics.weeklyStats.socialActivities} social activities this week.`);
    }

    return insights;
  }

  static getAnalyticsData(): AnalyticsData {
    const stored = localStorage.getItem(this.ANALYTICS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }

    // Initialize analytics data
    return {
      planningStreak: 0,
      completedActivities: 0,
      favoriteCategories: [],
      averageRating: 0,
      timeSpentPlanning: 0,
      goalProgress: {},
      weeklyStats: {
        activitiesCompleted: 0,
        categoriesExplored: 0,
        outdoorTime: 0,
        socialActivities: 0,
        budgetSpent: 0,
        wellnessActivities: 0
      },
      monthlyTrends: {
        mostActiveWeekend: '',
        preferredTheme: '',
        activityGrowth: 0,
        satisfactionTrend: 'stable',
        diversityScore: 0
      }
    };
  }

  private static saveAnalyticsData(analytics: AnalyticsData): void {
    localStorage.setItem(this.ANALYTICS_KEY, JSON.stringify(analytics));
  }

  private static checkForAchievements(analytics: AnalyticsData): void {
    const achievements = this.getAchievements();
    const newAchievements: Achievement[] = [];

    // Define achievement conditions
    const achievementChecks = [
      {
        id: 'first_plan',
        condition: analytics.planningStreak >= 1,
        achievement: {
          title: 'Weekend Warrior',
          description: 'Created your first weekend plan!',
          icon: '🗓️',
          category: 'planning' as const
        }
      },
      {
        id: 'streak_5',
        condition: analytics.planningStreak >= 5,
        achievement: {
          title: 'Consistency Champion',
          description: 'Planned 5 weekends in a row!',
          icon: '🔥',
          category: 'planning' as const
        }
      },
      {
        id: 'explorer',
        condition: analytics.favoriteCategories.length >= 6,
        achievement: {
          title: 'Activity Explorer',
          description: 'Tried activities from 6 different categories!',
          icon: '🗺️',
          category: 'exploration' as const
        }
      },
      {
        id: 'outdoor_enthusiast',
        condition: analytics.weeklyStats.outdoorTime >= 8,
        achievement: {
          title: 'Outdoor Enthusiast',
          description: 'Spent 8+ hours outdoors in a week!',
          icon: '🌲',
          category: 'wellness' as const
        }
      },
      {
        id: 'social_butterfly',
        condition: analytics.weeklyStats.socialActivities >= 5,
        achievement: {
          title: 'Social Butterfly',
          description: 'Engaged in 5+ social activities in a week!',
          icon: '🦋',
          category: 'social' as const
        }
      }
    ];

    achievementChecks.forEach(check => {
      if (check.condition && !achievements.some(a => a.id === check.id)) {
        newAchievements.push({
          id: check.id,
          ...check.achievement,
          unlockedAt: new Date()
        });
      }
    });

    if (newAchievements.length > 0) {
      const updatedAchievements = [...achievements, ...newAchievements];
      localStorage.setItem(this.ACHIEVEMENTS_KEY, JSON.stringify(updatedAchievements));
      
      // Show achievement notifications
      newAchievements.forEach(achievement => {
        this.showAchievementNotification(achievement);
      });
    }
  }

  private static getAchievements(): Achievement[] {
    const stored = localStorage.getItem(this.ACHIEVEMENTS_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  private static showAchievementNotification(achievement: Achievement): void {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(`🎉 Achievement Unlocked: ${achievement.title}`, {
        body: achievement.description,
        icon: '/vite.svg'
      });
    }
  }

  static exportAnalyticsData(): string {
    const analytics = this.getAnalyticsData();
    const achievements = this.getAchievements();
    
    const exportData = {
      analytics,
      achievements,
      exportedAt: new Date().toISOString(),
      version: '1.0'
    };

    return JSON.stringify(exportData, null, 2);
  }

  static importAnalyticsData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);
      
      if (data.analytics) {
        localStorage.setItem(this.ANALYTICS_KEY, JSON.stringify(data.analytics));
      }
      
      if (data.achievements) {
        localStorage.setItem(this.ACHIEVEMENTS_KEY, JSON.stringify(data.achievements));
      }
      
      return true;
    } catch (error) {
      console.error('Failed to import analytics data:', error);
      return false;
    }
  }
}
