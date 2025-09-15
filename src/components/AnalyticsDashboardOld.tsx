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
          <div className="flex items-center justify-center p-8">Loading analytics...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content max-w-6xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Analytics Dashboard</h2>
          <button onClick={onClose} className="professional-btn professional-btn-secondary text-sm p-2">
            ✕
          </button>
        </div>
        <div className="space-y-6">
          <div className="professional-card p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">📊 Your Planning Stats</h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-blue-600">{analytics.planningStreak}</div>
            <div className="text-sm text-blue-800 mt-1">Planning Streak</div>
          </div>
          <div className="bg-gradient-to-r from-green-50 to-green-100 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-green-600">{analytics.completedActivities}</div>
            <div className="text-sm text-green-800 mt-1">Activities Completed</div>
          </div>
          <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-purple-600">{analytics.favoriteCategories.length}</div>
            <div className="text-sm text-purple-800 mt-1">Categories Explored</div>
          </div>
          <div className="bg-gradient-to-r from-orange-50 to-orange-100 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-orange-600">{analytics.weeklyStats.outdoorTime}h</div>
            <div className="text-sm text-orange-800 mt-1">Outdoor Time</div>
          </div>
        </div>

        {insights.length > 0 && (
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-blue-900 mb-2">💡 Insights</h3>
            <ul className="space-y-1">
              {insights.map((insight, index) => (
                <li key={index} className="text-blue-800 text-sm">{insight}</li>
              ))}
            </ul>
          </div>
        )}

        {achievements.length > 0 && (
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">🏆 Achievements</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {achievements.slice(-4).map((achievement) => (
                <div key={achievement.id} className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 hover:bg-yellow-100 transition-colors">
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">{achievement.icon}</div>
                    <div>
                      <h4 className="font-medium text-gray-900">{achievement.title}</h4>
                      <p className="text-sm text-gray-600">{achievement.description}</p>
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
    </div>
  );
};

export default AnalyticsDashboard;
