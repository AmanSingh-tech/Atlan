import { useState } from 'react';
import { UserPreferences, ActivityCategory, Mood, CostLevel, EnergyLevel, NotificationPreferences } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  preferences?: UserPreferences;
  notifications?: NotificationPreferences;
  onPreferencesUpdate?: (preferences: UserPreferences) => void;
  onNotificationsUpdate?: (notifications: NotificationPreferences) => void;
  onClose: () => void;
}

export const SettingsModal = ({ 
  isOpen,
  preferences = {
    favoriteCategories: [],
    preferredMoods: [],
    budgetRange: 'medium',
    energyPreference: 'moderate',
    outdoorPreference: true,
    timePreferences: { earlyBird: false, nightOwl: false }
  }, 
  notifications = {
    enableReminders: true,
    reminderMinutes: 60,
    enableDailyPlanning: true,
    enableWeatherAlerts: true,
    enableMoodTracking: true
  },
  onPreferencesUpdate, 
  onNotificationsUpdate,
  onClose 
}: SettingsModalProps) => {
  if (!isOpen) return null;
  
  const [activeTab, setActiveTab] = useState<'preferences' | 'notifications' | 'data'>('preferences');
  const [localPreferences, setLocalPreferences] = useState<UserPreferences>(preferences);
  const [localNotifications, setLocalNotifications] = useState<NotificationPreferences>(notifications);

  const categoryOptions: { value: ActivityCategory; emoji: string; label: string }[] = [
    { value: 'food', emoji: '🍽️', label: 'Food & Dining' },
    { value: 'outdoor', emoji: '🌲', label: 'Outdoor' },
    { value: 'entertainment', emoji: '🎬', label: 'Entertainment' },
    { value: 'wellness', emoji: '🧘', label: 'Wellness' },
    { value: 'social', emoji: '👥', label: 'Social' },
    { value: 'creative', emoji: '🎨', label: 'Creative' },
    { value: 'learning', emoji: '📚', label: 'Learning' },
    { value: 'relaxation', emoji: '😌', label: 'Relaxation' },
    { value: 'fitness', emoji: '💪', label: 'Fitness' },
    { value: 'cultural', emoji: '🏛️', label: 'Cultural' },
    { value: 'adventure', emoji: '🏔️', label: 'Adventure' }
  ];

  const moodOptions: { value: Mood; emoji: string; label: string }[] = [
    { value: 'happy', emoji: '😊', label: 'Happy' },
    { value: 'excited', emoji: '🤩', label: 'Excited' },
    { value: 'energetic', emoji: '⚡', label: 'Energetic' },
    { value: 'relaxed', emoji: '😌', label: 'Relaxed' },
    { value: 'peaceful', emoji: '🧘', label: 'Peaceful' },
    { value: 'adventurous', emoji: '🏔️', label: 'Adventurous' },
    { value: 'social', emoji: '🎉', label: 'Social' },
    { value: 'focused', emoji: '🎯', label: 'Focused' },
    { value: 'calm', emoji: '🕊️', label: 'Calm' },
    { value: 'motivated', emoji: '🚀', label: 'Motivated' }
  ];

  const handleSave = () => {
    onPreferencesUpdate?.(localPreferences);
    onNotificationsUpdate?.(localNotifications);
    onClose();
  };

  const toggleCategory = (category: ActivityCategory) => {
    setLocalPreferences(prev => ({
      ...prev,
      favoriteCategories: prev.favoriteCategories.includes(category)
        ? prev.favoriteCategories.filter(c => c !== category)
        : [...prev.favoriteCategories, category]
    }));
  };

  const toggleMood = (mood: Mood) => {
    setLocalPreferences(prev => ({
      ...prev,
      preferredMoods: prev.preferredMoods.includes(mood)
        ? prev.preferredMoods.filter(m => m !== mood)
        : [...prev.preferredMoods, mood]
    }));
  };

  const exportData = () => {
    const data = {
      preferences: localPreferences,
      notifications: localNotifications,
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'weekend-planner-settings.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const clearAllData = () => {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      localStorage.clear();
      alert('All data has been cleared.');
      window.location.reload();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content max-w-5xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gradient flex items-center gap-3">
            <span className="floating-element">⚙️</span>
            Settings & Preferences
          </h2>
          <button 
            onClick={onClose} 
            className="btn btn-secondary btn-sm interactive-scale"
          >
            <span className="text-lg">✕</span>
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="glass-card p-2 mb-8">
          <div className="flex gap-2">
            <button
              className={`flex-1 px-4 py-3 rounded-lg font-semibold transition-all duration-300 ${
                activeTab === 'preferences'
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
              onClick={() => setActiveTab('preferences')}
            >
              🎯 Preferences
            </button>
            <button
              className={`flex-1 px-4 py-3 rounded-lg font-semibold transition-all duration-300 ${
                activeTab === 'notifications'
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
              onClick={() => setActiveTab('notifications')}
            >
              🔔 Notifications
            </button>
            <button
              className={`flex-1 px-4 py-3 rounded-lg font-semibold transition-all duration-300 ${
                activeTab === 'data'
                  ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
              onClick={() => setActiveTab('data')}
            >
              💾 Data
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'preferences' && (
          <div className="space-y-8">
            {/* Favorite Categories */}
            <div className="glass-card p-6">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <span>🎯</span>
                Favorite Activity Categories
              </h3>
              <p className="text-white/70 mb-6">Select your preferred activity types to get better recommendations</p>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {categoryOptions.map((category) => (
                  <button
                    key={category.value}
                    className={`p-4 rounded-xl font-semibold transition-all duration-300 ${
                      localPreferences.favoriteCategories.includes(category.value)
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg transform scale-105'
                        : 'glass-card text-white/80 hover:text-white hover:scale-105'
                    }`}
                    onClick={() => toggleCategory(category.value)}
                  >
                    <div className="text-2xl mb-2">{category.emoji}</div>
                    <div className="text-sm">{category.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Preferred Moods */}
            <div className="glass-card p-6">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <span>🎭</span>
                Preferred Moods
              </h3>
              <p className="text-white/70 mb-6">Choose the moods that best describe your ideal weekend</p>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {moodOptions.map((mood) => (
                  <button
                    key={mood.value}
                    className={`p-4 rounded-xl font-semibold transition-all duration-300 ${
                      localPreferences.preferredMoods.includes(mood.value)
                        ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg transform scale-105'
                        : 'glass-card text-white/80 hover:text-white hover:scale-105'
                    }`}
                    onClick={() => toggleMood(mood.value)}
                  >
                    <div className="text-2xl mb-2">{mood.emoji}</div>
                    <div className="text-sm">{mood.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Budget & Energy */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="glass-card p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <span>💰</span>
                  Budget Preference
                </h3>
                <div className="space-y-3">
                  {(['free', 'low', 'medium', 'high'] as CostLevel[]).map((level) => (
                    <button
                      key={level}
                      className={`w-full p-3 rounded-lg font-semibold transition-all duration-300 ${
                        localPreferences.budgetRange === level
                          ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg'
                          : 'glass-card text-white/80 hover:text-white'
                      }`}
                      onClick={() => setLocalPreferences(prev => ({ ...prev, budgetRange: level }))}
                    >
                      {level.charAt(0).toUpperCase() + level.slice(1)} Budget
                    </button>
                  ))}
                </div>
              </div>

              <div className="glass-card p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <span>⚡</span>
                  Energy Level
                </h3>
                <div className="space-y-3">
                  {(['low', 'moderate', 'high', 'very-high'] as EnergyLevel[]).map((level) => (
                    <button
                      key={level}
                      className={`w-full p-3 rounded-lg font-semibold transition-all duration-300 ${
                        localPreferences.energyPreference === level
                          ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg'
                          : 'glass-card text-white/80 hover:text-white'
                      }`}
                      onClick={() => setLocalPreferences(prev => ({ ...prev, energyPreference: level }))}
                    >
                      {level.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())} Energy
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Time & Activity Preferences */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span>🕐</span>
                Activity Preferences
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localPreferences.outdoorPreference}
                    onChange={(e) => setLocalPreferences(prev => ({ ...prev, outdoorPreference: e.target.checked }))}
                    className="w-5 h-5 rounded"
                  />
                  <span className="text-white">🌲 Prefer outdoor activities</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localPreferences.timePreferences.earlyBird}
                    onChange={(e) => setLocalPreferences(prev => ({ 
                      ...prev, 
                      timePreferences: { ...prev.timePreferences, earlyBird: e.target.checked }
                    }))}
                    className="w-5 h-5 rounded"
                  />
                  <span className="text-white">🌅 Early bird (morning activities)</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localPreferences.timePreferences.nightOwl}
                    onChange={(e) => setLocalPreferences(prev => ({ 
                      ...prev, 
                      timePreferences: { ...prev.timePreferences, nightOwl: e.target.checked }
                    }))}
                    className="w-5 h-5 rounded"
                  />
                  <span className="text-white">🦉 Night owl (evening activities)</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="space-y-6">
            <div className="glass-card p-6">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <span>🔔</span>
                Notification Settings
              </h3>
              
              <div className="space-y-6">
                <label className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">⏰</span>
                    <div>
                      <div className="text-white font-semibold">Activity Reminders</div>
                      <div className="text-white/70 text-sm">Get notified before your scheduled activities</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={localNotifications.enableReminders}
                    onChange={(e) => setLocalNotifications(prev => ({ ...prev, enableReminders: e.target.checked }))}
                    className="w-6 h-6 rounded toggle-switch"
                  />
                </label>

                {localNotifications.enableReminders && (
                  <div className="ml-12 glass-card p-4">
                    <label className="flex items-center gap-3">
                      <span className="text-white">Remind me</span>
                      <input
                        type="number"
                        min="5"
                        max="120"
                        value={localNotifications.reminderMinutes}
                        onChange={(e) => setLocalNotifications(prev => ({ ...prev, reminderMinutes: parseInt(e.target.value) }))}
                        className="bg-white/20 text-white px-3 py-2 rounded-lg w-20 text-center"
                      />
                      <span className="text-white">minutes before</span>
                    </label>
                  </div>
                )}

                <label className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">📅</span>
                    <div>
                      <div className="text-white font-semibold">Daily Planning</div>
                      <div className="text-white/70 text-sm">Daily reminders to plan your weekend</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={localNotifications.enableDailyPlanning}
                    onChange={(e) => setLocalNotifications(prev => ({ ...prev, enableDailyPlanning: e.target.checked }))}
                    className="w-6 h-6 rounded toggle-switch"
                  />
                </label>

                <label className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🌤️</span>
                    <div>
                      <div className="text-white font-semibold">Weather Alerts</div>
                      <div className="text-white/70 text-sm">Notifications about weather changes</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={localNotifications.enableWeatherAlerts}
                    onChange={(e) => setLocalNotifications(prev => ({ ...prev, enableWeatherAlerts: e.target.checked }))}
                    className="w-6 h-6 rounded toggle-switch"
                  />
                </label>

                <label className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🎭</span>
                    <div>
                      <div className="text-white font-semibold">Mood Tracking</div>
                      <div className="text-white/70 text-sm">Reminders to track your weekend mood</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={localNotifications.enableMoodTracking}
                    onChange={(e) => setLocalNotifications(prev => ({ ...prev, enableMoodTracking: e.target.checked }))}
                    className="w-6 h-6 rounded toggle-switch"
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'data' && (
          <div className="space-y-6">
            <div className="glass-card p-6">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <span>💾</span>
                Data Management
              </h3>
              
              <div className="space-y-4">
                <button
                  onClick={exportData}
                  className="btn btn-primary w-full group/btn"
                >
                  <span className="mr-2 group-hover/btn:scale-110 transition-transform duration-200">📥</span>
                  Export Settings & Data
                </button>
                
                <button
                  onClick={clearAllData}
                  className="btn btn-danger w-full group/btn"
                >
                  <span className="mr-2 group-hover/btn:scale-110 transition-transform duration-200">🗑️</span>
                  Clear All Data
                </button>
              </div>
              
              <div className="mt-6 p-4 bg-white/10 rounded-lg">
                <p className="text-white/70 text-sm">
                  Your data is stored locally in your browser. Exporting will create a backup file 
                  that you can use to restore your settings and preferences later.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end gap-4 mt-8">
          <button 
            onClick={onClose}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            className="btn btn-primary"
          >
            <span className="mr-2">💾</span>
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
