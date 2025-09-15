import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar, Grid, Sparkles, Save, FolderOpen, Download, BarChart3, 
  Settings, User, LogOut, Search, Palette, Zap, Clock, Heart 
} from 'lucide-react';
import { useWeekendPlanner } from '../hooks/useWeekendPlanner';
import { EnhancedActivityBrowser } from './EnhancedActivityBrowser';
import { DragDropProvider } from './DragDropProvider';
import EnhancedScheduleView from './EnhancedScheduleView';
import ThemeSelector from './ThemeSelector';
import ExportModal from './ExportModal';
import SavedPlansModal from './SavedPlansModal';
import AnalyticsDashboard from './AnalyticsDashboard';
import MoodTracker from './MoodTracker';
import SettingsModal from './SettingsModal';
import { SmartScheduler } from '../services/smartScheduler';
import { AIRecommendationEngine } from '../services/aiRecommendations';
import { Activity, WeekendPlan, WeekendMood, PlanTheme, ScheduleItem } from '../types';
import toast from 'react-hot-toast';

interface WeekendPlannerProps {
  user: {
    id: string;
    email: string;
    name: string;
  };
  onLogout: () => void;
}

export const WeekendPlanner: React.FC<WeekendPlannerProps> = ({ user, onLogout }) => {
  const planner = useWeekendPlanner();
  
  const [viewMode, setViewMode] = useState<'timeline' | 'grid' | 'calendar'>('timeline');
  const [showSavedPlans, setShowSavedPlans] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [currentMood, setCurrentMood] = useState<WeekendMood | undefined>();
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedDay, setSelectedDay] = useState<'saturday' | 'sunday'>('saturday');
  const [draggedItem, setDraggedItem] = useState<any>(null);

  const generateNewPlan = async () => {
    setIsGenerating(true);
    try {
      // Use AI recommendations to generate a smart plan
      const theme = planner.currentPlan?.theme || 'lazy';
      const existingPlan = planner.currentPlan || {
        id: '',
        name: '',
        theme: theme as PlanTheme,
        saturday: [],
        sunday: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Generate activities using AI
      const activities = JSON.parse(localStorage.getItem('activities') || '[]');
      const userHistory = planner.savedPlans;
      
      const recommendations = AIRecommendationEngine.generateIntelligentRecommendations(
        theme as PlanTheme,
        existingPlan,
        activities,
        userHistory
      );

      // Create optimized schedule
      const schedule = SmartScheduler.generateOptimalSchedule(
        recommendations.slice(0, 8),
        'saturday',
        theme as PlanTheme,
        {
          preferredStartTime: '09:00',
          maxActivitiesPerDay: 4,
          balanceEnergyLevels: true,
          avoidConflicts: true
        }
      );

      const newPlan: WeekendPlan = {
        id: Date.now().toString(),
        name: `${theme.charAt(0).toUpperCase() + theme.slice(1)} Weekend`,
        theme: theme as PlanTheme,
        saturday: schedule.schedule.filter(item => item.day === 'saturday'),
        sunday: schedule.schedule.filter(item => item.day === 'sunday'),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      planner.loadPlan(newPlan);
      toast.success('New weekend plan generated!');
    } catch (error) {
      toast.error('Failed to generate plan');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleThemeChange = (theme: PlanTheme) => {
    if (planner.currentPlan) {
      const updatedPlan = { ...planner.currentPlan, theme };
      planner.loadPlan(updatedPlan);
    }
  };

  const handleSavePlan = () => {
    if (planner.currentPlan) {
      planner.savePlan();
      toast.success('Plan saved successfully!');
    }
  };

  const handleAddActivity = async (activity: Activity, day: 'saturday' | 'sunday' = 'saturday'): Promise<boolean> => {
    try {
      const success = await planner.addActivityToSchedule(activity, day);
      if (success) {
        toast.success(`Added ${activity.name} to ${day}!`);
        return true;
      } else {
        toast.error('Failed to add activity');
        return false;
      }
    } catch (error) {
      toast.error('Error adding activity');
      return false;
    }
  };

  const handleDragStart = (event: any) => {
    const { active } = event;
    const activeData = active.data.current;
    setDraggedItem(activeData);
  };

  const handleDragEnd = (_event: any) => {
    setDraggedItem(null);
    // The EnhancedScheduleView will handle the actual drop logic
  };

  const handleReorderActivities = (day: 'saturday' | 'sunday', reorderedActivities: ScheduleItem[]) => {
    // Find the original activities for this day
    const originalActivities = day === 'saturday' ? planner.currentPlan.saturday : planner.currentPlan.sunday;
    
    // Find which items moved by comparing the arrays
    for (let newIndex = 0; newIndex < reorderedActivities.length; newIndex++) {
      const activity = reorderedActivities[newIndex];
      const oldIndex = originalActivities.findIndex(item => item.id === activity.id);
      
      if (oldIndex !== newIndex && oldIndex !== -1) {
        planner.reorderActivities(day, oldIndex, newIndex);
        break; // Only handle one move at a time
      }
    }
  };

  return (
    <DragDropProvider
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      draggedItem={draggedItem}
    >
      <div className="min-h-screen bg-dark-950">
      {/* Header */}
      <header className="professional-nav border-b border-dark-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <motion.h1 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-2xl font-bold text-white"
              >
                Weekend<span className="text-accent-400">ly</span>
              </motion.h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-dark-300">
                <User className="w-4 h-4" />
                <span>Welcome, {user.name}</span>
              </div>
              <button
                onClick={() => setShowSettings(true)}
                className="p-2 text-dark-400 hover:text-white hover:bg-dark-700 rounded-lg transition-colors"
              >
                <Settings className="w-5 h-5" />
              </button>
              <button
                onClick={onLogout}
                className="professional-btn professional-btn-secondary text-sm flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-3">
            <div className="space-y-6">
              {/* Theme Selector */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="professional-card p-6"
              >
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                  <Palette className="w-5 h-5 mr-2 text-accent-400" />
                  Weekend Theme
                </h3>
                <ThemeSelector 
                  currentTheme={planner.currentPlan?.theme || 'lazy'} 
                  onThemeChange={handleThemeChange} 
                />
              </motion.div>

              {/* Current Plan Info */}
              {planner.currentPlan && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="professional-card p-6"
                >
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                    <Calendar className="w-5 h-5 mr-2 text-accent-400" />
                    Current Plan
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-dark-300">Name:</span>
                      <span className="text-white font-medium">{planner.currentPlan.name}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-dark-300">Theme:</span>
                      <span className="text-accent-400 font-medium capitalize">{planner.currentPlan.theme}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-dark-300">Activities:</span>
                      <span className="text-white font-medium">
                        {[...planner.currentPlan.saturday, ...planner.currentPlan.sunday].length}
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Mood Tracker */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="professional-card p-6"
              >
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                  <Heart className="w-5 h-5 mr-2 text-accent-400" />
                  Weekend Mood
                </h3>
                <MoodTracker currentMood={currentMood} onMoodUpdate={setCurrentMood} onClose={() => {}} />
              </motion.div>

              {/* Quick Actions */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="professional-card p-6"
              >
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                  <Zap className="w-5 h-5 mr-2 text-accent-400" />
                  Quick Actions
                </h3>
                <div className="space-y-2">
                  <button 
                    onClick={() => setShowSavedPlans(true)}
                    className="w-full professional-btn professional-btn-secondary text-sm justify-start"
                  >
                    <FolderOpen className="w-4 h-4 mr-2" />
                    Saved Plans
                  </button>
                  <button 
                    onClick={() => setShowExportModal(true)}
                    className="w-full professional-btn professional-btn-secondary text-sm justify-start"
                    disabled={!planner.currentPlan}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export Plan
                  </button>
                  <button 
                    onClick={() => setShowAnalytics(true)}
                    className="w-full professional-btn professional-btn-secondary text-sm justify-start"
                  >
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Analytics
                  </button>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-9">
            <div className="space-y-6">
              {/* Action Bar */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <button
                    onClick={generateNewPlan}
                    disabled={isGenerating}
                    className="professional-btn professional-btn-primary flex items-center gap-2"
                  >
                    {isGenerating ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Sparkles className="w-5 h-5" />
                    )}
                    {isGenerating ? 'Generating...' : 'Generate New Plan'}
                  </button>
                  <button
                    onClick={handleSavePlan}
                    className="professional-btn professional-btn-secondary"
                    disabled={!planner.currentPlan}
                  >
                    <Save className="w-5 h-5 mr-2" />
                    Save Plan
                  </button>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setViewMode('timeline')}
                    className={`professional-btn ${viewMode === 'timeline' ? 'professional-btn-primary' : 'professional-btn-secondary'} text-sm`}
                  >
                    <Clock className="w-4 h-4 mr-1" />
                    Timeline
                  </button>
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`professional-btn ${viewMode === 'grid' ? 'professional-btn-primary' : 'professional-btn-secondary'} text-sm`}
                  >
                    <Grid className="w-4 h-4 mr-1" />
                    Grid
                  </button>
                  <button
                    onClick={() => setViewMode('calendar')}
                    className={`professional-btn ${viewMode === 'calendar' ? 'professional-btn-primary' : 'professional-btn-secondary'} text-sm`}
                  >
                    <Calendar className="w-4 h-4 mr-1" />
                    Calendar
                  </button>
                </div>
              </motion.div>

              {/* Schedule View */}
              {planner.currentPlan ? (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="professional-card p-6"
                >
                  <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
                    <Calendar className="w-6 h-6 mr-2 text-accent-400" />
                    Weekend Schedule - {viewMode.toUpperCase()}
                  </h3>
                  <EnhancedScheduleView 
                    saturday={planner.currentPlan.saturday}
                    sunday={planner.currentPlan.sunday}
                    onRemoveActivity={planner.removeActivityFromSchedule}
                    onUpdateTime={planner.updateActivityTime}
                    onReorderActivities={handleReorderActivities}
                    onClearSchedule={planner.clearSchedule}
                    viewMode={viewMode}
                  />
                </motion.div>
              ) : (
                <div className="professional-card p-6">
                  <div className="text-white text-center">
                    <h3 className="text-xl font-semibold mb-4">No Plan Found</h3>
                    <p>Please create a plan first to see the schedule.</p>
                    <p className="text-sm text-gray-400 mt-2">Debug: currentPlan is {planner.currentPlan ? 'defined' : 'undefined'}</p>
                  </div>
                </div>
              )}

              {/* Activity Browser */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="professional-card p-6"
              >
                <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
                  <Search className="w-6 h-6 mr-2 text-accent-400" />
                  Browse Activities
                </h3>
                <EnhancedActivityBrowser 
                  onAddActivity={handleAddActivity}
                  selectedDay={selectedDay}
                  onDayChange={setSelectedDay}
                />
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <SavedPlansModal 
        isOpen={showSavedPlans} 
        onClose={() => setShowSavedPlans(false)}
        plans={planner.savedPlans}
        onLoadPlan={(plan: WeekendPlan) => {
          planner.loadPlan(plan);
          setShowSavedPlans(false);
          toast.success('Plan loaded successfully!');
        }}
      />
      
      <ExportModal 
        isOpen={showExportModal} 
        onClose={() => setShowExportModal(false)}
        plan={planner.currentPlan}
      />
      
      <SettingsModal 
        isOpen={showSettings} 
        onClose={() => setShowSettings(false)}
      />
      
      <AnalyticsDashboard 
        isOpen={showAnalytics} 
        onClose={() => setShowAnalytics(false)}
      />
    </div>
    </DragDropProvider>
  );
};
