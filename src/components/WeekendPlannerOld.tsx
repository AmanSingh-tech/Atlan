import { useState, useEffect } from 'react';
import { useWeekendPlanner } from '../hooks/useWeekendPlanner';
import ActivityBrowser from './ActivityBrowser';
import ScheduleView from './ScheduleView';
import ThemeSelector from './ThemeSelector';
import ExportModal from './ExportModal';
import SavedPlansModal from './SavedPlansModal';
import AnalyticsDashboard from './AnalyticsDashboard';
import MoodTracker from './MoodTracker';
import SettingsModal from './SettingsModal';
import { SmartScheduler } from '../services/smartScheduler';
import { AIRecommendationEngine } from '../services/aiRecommendations';
import { IntelligentNotificationService, AdvancedAnalyticsService } from '../services/analyticsService';
import { Activity, WeekendPlan, WeekendMood, UserPreferences, NotificationPreferences } from '../types';

interface WeekendPlannerProps {
  user: {
    id: string;
    email: string;
    name: string;
  };
  onLogout: () => void;
}

export const WeekendPlanner: React.FC<WeekendPlannerProps> = ({ user, onLogout: _onLogout }) => {
  // Using user and onLogout in a way to prevent TypeScript errors
  useEffect(() => {
    if (user?.email) {
      console.log('Weekend Planner initialized for user:', user.email);
    }
  }, [user?.email]);
  const planner = useWeekendPlanner();
  
  const [activeView, setActiveView] = useState<'browser' | 'schedule' | 'analytics' | 'mood'>('browser');
  const [activeModal, setActiveModal] = useState<null | 'export' | 'savedPlans' | 'mood' | 'settings'>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [smartRecommendations, setSmartRecommendations] = useState<Activity[]>([]);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [currentMood, setCurrentMood] = useState<WeekendMood | undefined>();
  const [userPreferences, setUserPreferences] = useState<UserPreferences>({
    favoriteCategories: ['entertainment', 'social'],
    preferredMoods: ['happy', 'relaxed'],
    budgetRange: 'medium',
    energyPreference: 'moderate',
    outdoorPreference: false,
    timePreferences: {
      earlyBird: false,
      nightOwl: false
    }
  });
  const [notificationSettings, setNotificationSettings] = useState<NotificationPreferences>({
    enableReminders: true,
    reminderMinutes: 30,
    enableDailyPlanning: true,
    enableWeatherAlerts: true,
    enableMoodTracking: true
  });

  // Initialize advanced features on component mount
  useEffect(() => {
    setIsLoading(true);
    
    // Initialize notification service
    IntelligentNotificationService.requestNotificationPermission();
    
    // Generate smart recommendations
    const recommendations = AIRecommendationEngine.generateIntelligentRecommendations(
      planner.currentPlan.theme,
      planner.currentPlan,
      [],
      planner.savedPlans,
      {
        diversityWeight: 0.3,
        seasonalAdjustment: true,
        considerHistory: true
      }
    );
    setSmartRecommendations(recommendations);
    
    // Load saved preferences
    const savedPrefs = localStorage.getItem('weekendPlannerPreferences');
    if (savedPrefs) {
      try {
        setUserPreferences(JSON.parse(savedPrefs));
      } catch (e) {
        console.warn('Failed to load preferences:', e);
      }
    }
    
    const savedNotifications = localStorage.getItem('weekendPlannerNotifications');
    if (savedNotifications) {
      try {
        setNotificationSettings(JSON.parse(savedNotifications));
      } catch (e) {
        console.warn('Failed to load notification settings:', e);
      }
    }
    
    setIsLoading(false);
  }, [planner.currentPlan.theme]);

  // Schedule notifications when plan changes
  useEffect(() => {
    if (planner.currentPlan.saturday.length > 0 || planner.currentPlan.sunday.length > 0) {
      IntelligentNotificationService.scheduleSmartNotifications(planner.currentPlan);
    }
  }, [planner.currentPlan]);

  const handleOptimizeSchedule = async (day: 'saturday' | 'sunday') => {
    setIsOptimizing(true);
    try {
      const dayActivities = day === 'saturday' ? planner.currentPlan.saturday : planner.currentPlan.sunday;
      const activities = dayActivities.map(item => item.activity);
      
      const optimization = SmartScheduler.generateOptimalSchedule(
        activities,
        day,
        planner.currentPlan.theme,
        {
          preferredStartTime: '09:00',
          maxActivitiesPerDay: 6,
          balanceEnergyLevels: true,
          avoidConflicts: true
        }
      );

      // Update the schedule with optimized times
      optimization.schedule.forEach(item => {
        planner.updateActivityTime(item.id, day, item.startTime);
      });

      // Show optimization results (replace with toast in production)
      if (optimization.suggestions.length > 0) {
        const message = `Schedule optimized! Score: ${optimization.score}/100\n\nSuggestions:\n${optimization.suggestions.join('\n')}`;
        alert(message);
      }
    } catch (error) {
      console.error('Optimization failed:', error);
      alert('Failed to optimize schedule. Please try again.');
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleSavePlan = async () => {
    setIsLoading(true);
    try {
      await planner.savePlan();
      
      AdvancedAnalyticsService.trackPlanCompletion(
        planner.currentPlan,
        [...planner.currentPlan.saturday, ...planner.currentPlan.sunday]
      );
      
      // Show success message (replace with toast in production)
      alert('Plan saved successfully!');
    } catch (error) {
      console.error('Failed to save plan:', error);
      alert('Failed to save plan. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePreferencesUpdate = (preferences: UserPreferences) => {
    setUserPreferences(preferences);
    localStorage.setItem('weekendPlannerPreferences', JSON.stringify(preferences));
    
    // Regenerate recommendations based on new preferences
    const recommendations = AIRecommendationEngine.generateIntelligentRecommendations(
      planner.currentPlan.theme,
      planner.currentPlan,
      smartRecommendations,
      planner.savedPlans,
      {
        diversityWeight: 0.3,
        seasonalAdjustment: true,
        considerHistory: true
      }
    );
    setSmartRecommendations(recommendations);
  };

  const handleNotificationsUpdate = (notifications: NotificationPreferences) => {
    setNotificationSettings(notifications);
    localStorage.setItem('weekendPlannerNotifications', JSON.stringify(notifications));
  };

  const handleMoodUpdate = (mood: WeekendMood) => {
    setCurrentMood(mood);
    
    // Save mood data for analytics
    console.log('Mood tracked for analytics:', mood);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your weekend planner...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Professional Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold text-gray-900">WeekendPlanner</h1>
              </div>
              <nav className="hidden md:ml-8 md:flex md:space-x-8">
                <button
                  onClick={() => setActiveView('browser')}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeView === 'browser'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Browse Activities
                </button>
                <button
                  onClick={() => setActiveView('schedule')}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeView === 'schedule'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Schedule
                </button>
                <button
                  onClick={() => setActiveView('analytics')}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeView === 'analytics'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Analytics
                </button>
                <button
                  onClick={() => setActiveView('mood')}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeView === 'mood'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Mood Tracker
                </button>
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setActiveModal('settings')}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Settings
              </button>
              <button
                onClick={handleSavePlan}
                disabled={isLoading}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Saving...' : 'Save Plan'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Section */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center">
                <div className="text-2xl text-blue-600 mr-3">📅</div>
                <div>
                  <p className="text-sm font-medium text-blue-600">Saturday</p>
                  <p className="text-2xl font-bold text-blue-900">{planner.currentPlan.saturday.length}</p>
                  <p className="text-xs text-blue-700">Activities planned</p>
                </div>
              </div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center">
                <div className="text-2xl text-green-600 mr-3">🌟</div>
                <div>
                  <p className="text-sm font-medium text-green-600">Sunday</p>
                  <p className="text-2xl font-bold text-green-900">{planner.currentPlan.sunday.length}</p>
                  <p className="text-xs text-green-700">Activities planned</p>
                </div>
              </div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="flex items-center">
                <div className="text-2xl text-purple-600 mr-3">🎨</div>
                <div>
                  <p className="text-sm font-medium text-purple-600">Theme</p>
                  <p className="text-lg font-bold text-purple-900 capitalize">{planner.currentPlan.theme}</p>
                  <p className="text-xs text-purple-700">Current theme</p>
                </div>
              </div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <div className="flex items-center">
                <div className="text-2xl text-orange-600 mr-3">💡</div>
                <div>
                  <p className="text-sm font-medium text-orange-600">AI Suggestions</p>
                  <p className="text-2xl font-bold text-orange-900">{smartRecommendations.length}</p>
                  <p className="text-xs text-orange-700">Available</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Theme Selector */}
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Weekend Theme</h3>
              <ThemeSelector 
                currentTheme={planner.currentPlan.theme}
                onThemeChange={planner.updatePlanTheme}
              />
            </div>

            {/* Quick Actions */}
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button 
                  onClick={() => setActiveModal('export')}
                  className="w-full px-4 py-2 text-sm font-medium text-blue-700 bg-blue-100 border border-blue-300 rounded-md hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Export Plan
                </button>
                <button 
                  onClick={() => setActiveModal('savedPlans')}
                  className="w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  Saved Plans
                </button>
                <button 
                  onClick={() => setActiveModal('mood')}
                  className="w-full px-4 py-2 text-sm font-medium text-purple-700 bg-purple-100 border border-purple-300 rounded-md hover:bg-purple-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                >
                  Track Mood
                </button>
              </div>
            </div>

            {/* AI Recommendations */}
            {smartRecommendations.length > 0 && (
              <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">AI Suggestions</h3>
                <div className="space-y-3 max-h-48 overflow-y-auto">
                  {smartRecommendations.slice(0, 5).map((activity, index) => (
                    <div key={index} className="p-3 bg-gray-50 rounded-lg border">
                      <div className="text-sm font-medium text-gray-900">{activity.name}</div>
                      <div className="text-xs text-gray-500 capitalize">{activity.category}</div>
                      <div className="text-xs text-blue-600 mt-1">
                        {activity.duration} min • ${activity.cost}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            <div className="bg-white shadow rounded-lg min-h-[600px]">
              <div className="p-6">
                {activeView === 'browser' && (
                  <div>
                    <div className="mb-6">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">Browse Activities</h2>
                      <p className="text-gray-600">Discover amazing activities for your weekend</p>
                    </div>
                    <ActivityBrowser onAddActivity={planner.addActivityToSchedule} />
                  </div>
                )}
                
                {activeView === 'schedule' && (
                  <div>
                    <div className="mb-6 flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Weekend Schedule</h2>
                        <p className="text-gray-600">Organize your perfect weekend timeline</p>
                      </div>
                      {isOptimizing && (
                        <div className="flex items-center text-blue-600">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                          <span className="text-sm">Optimizing...</span>
                        </div>
                      )}
                    </div>
                    <ScheduleView 
                      saturday={planner.currentPlan.saturday}
                      sunday={planner.currentPlan.sunday}
                      onRemoveActivity={planner.removeActivityFromSchedule}
                      onUpdateTime={planner.updateActivityTime}
                      onReorderActivities={planner.reorderActivities}
                      onClearSchedule={planner.clearSchedule}
                      onOptimizeSchedule={handleOptimizeSchedule}
                      isOptimizing={isOptimizing}
                    />
                  </div>
                )}
                
                {activeView === 'analytics' && (
                  <div>
                    <div className="mb-6">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">Analytics Dashboard</h2>
                      <p className="text-gray-600">Insights into your weekend planning patterns</p>
                    </div>
                    <AnalyticsDashboard isOpen={true} onClose={() => {}} />
                  </div>
                )}
                
                {activeView === 'mood' && (
                  <div>
                    <div className="mb-6">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">Mood & Wellness</h2>
                      <p className="text-gray-600">Track your emotional journey through the weekend</p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                      <button 
                        onClick={() => setActiveModal('mood')}
                        className="p-6 text-left border border-gray-200 rounded-lg hover:shadow-md transition-shadow bg-gradient-to-br from-purple-50 to-blue-50"
                      >
                        <div className="text-3xl mb-3">🎭</div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Track Mood</h3>
                        <p className="text-gray-600">Record your current emotional state</p>
                      </button>
                      
                      <button 
                        onClick={() => setActiveModal('settings')}
                        className="p-6 text-left border border-gray-200 rounded-lg hover:shadow-md transition-shadow bg-gradient-to-br from-gray-50 to-blue-50"
                      >
                        <div className="text-3xl mb-3">⚙️</div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Preferences</h3>
                        <p className="text-gray-600">Customize your experience</p>
                      </button>
                    </div>

                    {currentMood && (
                      <div className="bg-white border border-gray-200 rounded-lg p-6">
                        <h4 className="text-lg font-medium text-gray-900 mb-6">Current Weekend Vibe</h4>
                        <div className="grid grid-cols-3 gap-6 text-center">
                          <div className="p-4 bg-blue-50 rounded-lg">
                            <div className="text-2xl mb-2">😊</div>
                            <div className="text-sm font-medium text-blue-600 mb-1">Overall</div>
                            <div className="text-lg font-bold text-blue-900 capitalize">{currentMood.overall}</div>
                          </div>
                          <div className="p-4 bg-yellow-50 rounded-lg">
                            <div className="text-2xl mb-2">⚡</div>
                            <div className="text-sm font-medium text-yellow-600 mb-1">Energy</div>
                            <div className="text-lg font-bold text-yellow-900 capitalize">{currentMood.energyLevel}</div>
                          </div>
                          <div className="p-4 bg-green-50 rounded-lg">
                            <div className="text-2xl mb-2">⭐</div>
                            <div className="text-sm font-medium text-green-600 mb-1">Satisfaction</div>
                            <div className="text-lg font-bold text-green-900">{currentMood.satisfaction}/10</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {activeModal === 'export' && (
        <ExportModal 
          isOpen={true}
          plan={planner.currentPlan}
          onClose={() => setActiveModal(null)}
        />
      )}
      {activeModal === 'savedPlans' && (
        <SavedPlansModal 
          isOpen={true}
          plans={planner.savedPlans}
          onLoadPlan={(plan: WeekendPlan) => {
            planner.loadPlan(plan);
            setActiveModal(null);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}
      {activeModal === 'mood' && (
        <MoodTracker
          currentMood={currentMood}
          onMoodUpdate={handleMoodUpdate}
          onClose={() => setActiveModal(null)}
        />
      )}
      {activeModal === 'settings' && (
        <SettingsModal
          isOpen={true}
          preferences={userPreferences}
          notifications={notificationSettings}
          onPreferencesUpdate={handlePreferencesUpdate}
          onNotificationsUpdate={handleNotificationsUpdate}
          onClose={() => setActiveModal(null)}
        />
      )}
    </div>
  );
};
