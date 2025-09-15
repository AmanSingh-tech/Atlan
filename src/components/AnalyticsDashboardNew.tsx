import { useState, useEffect } from 'react';
import { AdvancedAnalyticsService, AnalyticsData, Achievement } from '../services/analyticsService';

interface AnalyticsDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AnalyticsDashboard = ({ isOpen, onClose }: AnalyticsDashboardProps) => {
  if (!isOpen) return null;
  
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [insights, setInsights] = useState<string[]>([]);

  useEffect(() => {
    const data = AdvancedAnalyticsService.getAnalyticsData();
    setAnalytics(data);
    
    const storedAchievements = localStorage.getItem('weekend_planner_achievements');
    if (storedAchievements) {
      setAchievements(JSON.parse(storedAchievements));
    }

    const generatedInsights = AdvancedAnalyticsService.generateInsights(data);
    setInsights(generatedInsights);
  }, []);

  if (!analytics) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-center p-8 text-white">
            Loading analytics...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content max-w-6xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">📊 Analytics Dashboard</h2>
          <button 
            onClick={onClose} 
            className="professional-btn professional-btn-secondary text-sm p-2"
          >
            ✕
          </button>
        </div>

        <div className="space-y-6">
          {/* Main Stats */}
          <div className="professional-card p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Weekend Planning Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-dark-700 rounded-lg">
                <div className="text-2xl text-accent-400 mb-2">�</div>
                <div className="text-xl font-bold text-white">{analytics.planningStreak}</div>
                <div className="text-sm text-dark-300">Planning Streak</div>
              </div>
              <div className="text-center p-4 bg-dark-700 rounded-lg">
                <div className="text-2xl text-accent-400 mb-2">⭐</div>
                <div className="text-xl font-bold text-white">{analytics.averageRating?.toFixed(1) || 'N/A'}</div>
                <div className="text-sm text-dark-300">Avg Rating</div>
              </div>
              <div className="text-center p-4 bg-dark-700 rounded-lg">
                <div className="text-2xl text-accent-400 mb-2">✅</div>
                <div className="text-xl font-bold text-white">{analytics.completedActivities}</div>
                <div className="text-sm text-dark-300">Completed Activities</div>
              </div>
              <div className="text-center p-4 bg-dark-700 rounded-lg">
                <div className="text-2xl text-accent-400 mb-2">⏱️</div>
                <div className="text-xl font-bold text-white">{analytics.timeSpentPlanning}</div>
                <div className="text-sm text-dark-300">Hours Planning</div>
              </div>
            </div>
          </div>

          {/* Insights */}
          {insights.length > 0 && (
            <div className="professional-card p-6">
              <h3 className="text-lg font-semibold text-white mb-4">💡 Insights</h3>
              <div className="space-y-3">
                {insights.slice(0, 3).map((insight, index) => (
                  <div key={index} className="p-3 bg-dark-700 rounded-lg">
                    <p className="text-dark-300">{insight}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Achievements */}
          {achievements.length > 0 && (
            <div className="professional-card p-6">
              <h3 className="text-lg font-semibold text-white mb-4">🏆 Recent Achievements</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {achievements.slice(-4).map((achievement) => (
                  <div 
                    key={achievement.id} 
                    className="p-3 bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="text-2xl">{achievement.icon}</div>
                      <div>
                        <h4 className="font-medium text-white">{achievement.title}</h4>
                        <p className="text-sm text-dark-300">{achievement.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
