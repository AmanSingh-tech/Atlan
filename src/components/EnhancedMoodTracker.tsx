import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, Sun, Zap, Coffee, Brain, Smile,
  TrendingUp, TrendingDown, BarChart3,
  Calendar, Activity, Target
} from 'lucide-react';
import { WeekendMood, Mood, EnergyLevel } from '../types';

interface EnhancedMoodTrackerProps {
  currentMood?: WeekendMood;
  onMoodUpdate: (mood: WeekendMood) => void;
  onClose: () => void;
  isOpen: boolean;
  moodHistory?: WeekendMood[];
}

interface MoodMetrics {
  averageSatisfaction: number;
  moodTrend: 'improving' | 'declining' | 'stable';
  dominantMood: Mood;
  energyPattern: string;
  stressPattern: string;
}

const moodEmojis: Record<Mood, { emoji: string; color: string; description: string }> = {
  excited: { emoji: '🤩', color: 'from-yellow-400 to-orange-500', description: 'Thrilled and energetic' },
  happy: { emoji: '😊', color: 'from-green-400 to-blue-500', description: 'Content and positive' },
  peaceful: { emoji: '😌', color: 'from-blue-400 to-purple-500', description: 'Peaceful and satisfied' },
  relaxed: { emoji: '😎', color: 'from-teal-400 to-blue-500', description: 'Calm and at ease' },
  energetic: { emoji: '⚡', color: 'from-yellow-500 to-red-500', description: 'Full of energy' },
  social: { emoji: '🤝', color: 'from-pink-400 to-purple-500', description: 'Enjoying company' },
  focused: { emoji: '🎯', color: 'from-blue-500 to-indigo-600', description: 'Concentrated and clear' },
  adventurous: { emoji: '🏔️', color: 'from-orange-500 to-red-500', description: 'Ready for adventure' },
  calm: { emoji: '🧘', color: 'from-green-400 to-teal-500', description: 'Serene and balanced' },
  motivated: { emoji: '�', color: 'from-purple-500 to-pink-500', description: 'Driven and inspired' }
};

const energyLevels: Record<EnergyLevel, { icon: React.ReactNode; color: string; description: string }> = {
  low: { icon: <Coffee className="w-5 h-5" />, color: 'from-gray-400 to-gray-600', description: 'Need energy boost' },
  moderate: { icon: <Sun className="w-5 h-5" />, color: 'from-yellow-400 to-orange-500', description: 'Balanced energy' },
  high: { icon: <Zap className="w-5 h-5" />, color: 'from-green-400 to-blue-500', description: 'Full of energy' },
  'very-high': { icon: <Zap className="w-5 h-5" />, color: 'from-red-400 to-pink-500', description: 'Extremely energetic' }
};


export const EnhancedMoodTracker: React.FC<EnhancedMoodTrackerProps> = ({
  currentMood,
  onMoodUpdate,
  onClose,
  isOpen,
  moodHistory = []
}) => {
  const [mood, setMood] = useState<WeekendMood>(currentMood || {
    overall: 'happy',
    saturday: 'happy',
    sunday: 'happy',
    energyLevel: 'moderate',
    stressLevel: 'low',
    satisfaction: 7
  });

  const [activeView, setActiveView] = useState<'current' | 'history' | 'insights'>('current');
  const [selectedDay, setSelectedDay] = useState<'overall' | 'saturday' | 'sunday'>('overall');

  useEffect(() => {
    if (currentMood) {
      setMood(currentMood);
    }
  }, [currentMood]);

  const calculateMoodMetrics = (): MoodMetrics => {
    if (moodHistory.length === 0) {
      return {
        averageSatisfaction: mood.satisfaction,
        moodTrend: 'stable',
        dominantMood: mood.overall,
        energyPattern: 'Consistent',
        stressPattern: 'Low'
      };
    }

    const avgSatisfaction = moodHistory.reduce((sum, m) => sum + m.satisfaction, 0) / moodHistory.length;
    
    // Calculate trend
    const recentSatisfaction = moodHistory.slice(-3).reduce((sum, m) => sum + m.satisfaction, 0) / Math.min(3, moodHistory.length);
    const olderSatisfaction = moodHistory.slice(0, -3).reduce((sum, m) => sum + m.satisfaction, 0) / Math.max(1, moodHistory.length - 3);
    
    let moodTrend: 'improving' | 'declining' | 'stable' = 'stable';
    if (recentSatisfaction > olderSatisfaction + 1) moodTrend = 'improving';
    else if (recentSatisfaction < olderSatisfaction - 1) moodTrend = 'declining';

    // Dominant mood
    const moodCounts: Record<Mood, number> = {
      excited: 0, happy: 0, peaceful: 0, relaxed: 0, energetic: 0,
      social: 0, focused: 0, adventurous: 0, calm: 0, motivated: 0
    };
    
    moodHistory.forEach(m => {
      moodCounts[m.overall]++;
      moodCounts[m.saturday]++;
      moodCounts[m.sunday]++;
    });

    const dominantMood = Object.entries(moodCounts)
      .sort(([,a], [,b]) => b - a)[0][0] as Mood;

    return {
      averageSatisfaction: avgSatisfaction,
      moodTrend,
      dominantMood,
      energyPattern: 'Consistent', // Could be enhanced with more data
      stressPattern: 'Manageable'
    };
  };

  const metrics = calculateMoodMetrics();

  const handleMoodChange = (day: 'overall' | 'saturday' | 'sunday', newMood: Mood) => {
    setMood(prev => ({ ...prev, [day]: newMood }));
  };

  const handleSave = () => {
    onMoodUpdate(mood);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-gray-900 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl border border-gray-700"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-pink-600 to-purple-600 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Enhanced Mood Tracker</h2>
                <p className="text-pink-100">Track and understand your weekend emotions</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors text-white"
            >
              ×
            </button>
          </div>

          {/* View Navigation */}
          <div className="flex space-x-1 mt-6 bg-black/20 rounded-lg p-1">
            {[
              { id: 'current', label: 'Current Mood', icon: <Smile className="w-4 h-4" /> },
              { id: 'history', label: 'History', icon: <Calendar className="w-4 h-4" /> },
              { id: 'insights', label: 'Insights', icon: <BarChart3 className="w-4 h-4" /> }
            ].map(view => (
              <button
                key={view.id}
                onClick={() => setActiveView(view.id as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all ${
                  activeView === view.id 
                    ? 'bg-white text-purple-600 shadow-lg' 
                    : 'text-white hover:bg-white/10'
                }`}
              >
                {view.icon}
                <span className="font-medium">{view.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          <AnimatePresence mode="wait">
            {activeView === 'current' && (
              <motion.div
                key="current"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                {/* Day Selection */}
                <div className="flex space-x-2">
                  {[
                    { id: 'overall', label: 'Overall Weekend' },
                    { id: 'saturday', label: 'Saturday' },
                    { id: 'sunday', label: 'Sunday' }
                  ].map(day => (
                    <button
                      key={day.id}
                      onClick={() => setSelectedDay(day.id as any)}
                      className={`px-4 py-2 rounded-lg transition-all ${
                        selectedDay === day.id
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      {day.label}
                    </button>
                  ))}
                </div>

                {/* Mood Selection */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">How are you feeling?</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {Object.entries(moodEmojis).map(([moodKey, moodData]) => (
                      <motion.button
                        key={moodKey}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleMoodChange(selectedDay, moodKey as Mood)}
                        className={`p-4 rounded-xl border-2 transition-all ${
                          mood[selectedDay] === moodKey
                            ? 'border-purple-500 bg-purple-500/20'
                            : 'border-gray-600 hover:border-gray-500 bg-gray-800'
                        }`}
                      >
                        <div className="text-3xl mb-2">{moodData.emoji}</div>
                        <div className="text-sm text-white font-medium capitalize">{moodKey}</div>
                        <div className="text-xs text-gray-400">{moodData.description}</div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Energy Level */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Energy Level</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {Object.entries(energyLevels).map(([level, data]) => (
                      <motion.button
                        key={level}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setMood(prev => ({ ...prev, energyLevel: level as EnergyLevel }))}
                        className={`p-4 rounded-xl border-2 transition-all ${
                          mood.energyLevel === level
                            ? 'border-purple-500 bg-purple-500/20'
                            : 'border-gray-600 hover:border-gray-500 bg-gray-800'
                        }`}
                      >
                        <div className={`inline-flex p-2 rounded-lg bg-gradient-to-r ${data.color} text-white mb-2`}>
                          {data.icon}
                        </div>
                        <div className="text-sm text-white font-medium capitalize">{level}</div>
                        <div className="text-xs text-gray-400">{data.description}</div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Satisfaction Scale */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Overall Satisfaction</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between text-sm text-gray-400">
                      <span>Not satisfied</span>
                      <span>Very satisfied</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={mood.satisfaction}
                      onChange={(e) => setMood(prev => ({ ...prev, satisfaction: parseInt(e.target.value) }))}
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                    />
                    <div className="text-center">
                      <span className="text-2xl font-bold text-purple-400">{mood.satisfaction}/10</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeView === 'insights' && (
              <motion.div
                key="insights"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">Mood Insights</h3>
                  <p className="text-gray-400 mb-6">Understanding your emotional patterns</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-4 rounded-xl text-white">
                    <Target className="w-8 h-8 mb-3 opacity-80" />
                    <h4 className="font-semibold mb-1">Avg Satisfaction</h4>
                    <p className="text-2xl font-bold">{metrics.averageSatisfaction.toFixed(1)}/10</p>
                  </div>

                  <div className={`bg-gradient-to-br p-4 rounded-xl text-white ${
                    metrics.moodTrend === 'improving' ? 'from-green-600 to-green-700' :
                    metrics.moodTrend === 'declining' ? 'from-red-600 to-red-700' :
                    'from-gray-600 to-gray-700'
                  }`}>
                    {metrics.moodTrend === 'improving' ? <TrendingUp className="w-8 h-8 mb-3 opacity-80" /> :
                     metrics.moodTrend === 'declining' ? <TrendingDown className="w-8 h-8 mb-3 opacity-80" /> :
                     <Activity className="w-8 h-8 mb-3 opacity-80" />}
                    <h4 className="font-semibold mb-1">Trend</h4>
                    <p className="text-xl font-bold capitalize">{metrics.moodTrend}</p>
                  </div>

                  <div className="bg-gradient-to-br from-purple-600 to-purple-700 p-4 rounded-xl text-white">
                    <Brain className="w-8 h-8 mb-3 opacity-80" />
                    <h4 className="font-semibold mb-1">Dominant Mood</h4>
                    <p className="text-xl font-bold capitalize">{metrics.dominantMood}</p>
                  </div>

                  <div className="bg-gradient-to-br from-orange-600 to-orange-700 p-4 rounded-xl text-white">
                    <Zap className="w-8 h-8 mb-3 opacity-80" />
                    <h4 className="font-semibold mb-1">Energy Pattern</h4>
                    <p className="text-xl font-bold">{metrics.energyPattern}</p>
                  </div>
                </div>

                <div className="bg-gray-800 rounded-xl p-6">
                  <h4 className="text-lg font-semibold text-white mb-4">Mood Recommendations</h4>
                  <div className="space-y-3">
                    {mood.stressLevel === 'high' && (
                      <div className="flex items-center space-x-3 p-3 bg-red-500/20 rounded-lg border border-red-500/30">
                        <Heart className="w-5 h-5 text-red-400" />
                        <p className="text-red-300">Consider adding more relaxation activities to reduce stress</p>
                      </div>
                    )}
                    {mood.energyLevel === 'low' && (
                      <div className="flex items-center space-x-3 p-3 bg-yellow-500/20 rounded-lg border border-yellow-500/30">
                        <Coffee className="w-5 h-5 text-yellow-400" />
                        <p className="text-yellow-300">Try gentle activities or rest to recharge your energy</p>
                      </div>
                    )}
                    {mood.satisfaction < 5 && (
                      <div className="flex items-center space-x-3 p-3 bg-blue-500/20 rounded-lg border border-blue-500/30">
                        <Target className="w-5 h-5 text-blue-400" />
                        <p className="text-blue-300">Consider adjusting your weekend activities to boost satisfaction</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-700 p-6 bg-gray-800/50">
          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-6 py-2 text-gray-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
            >
              Save Mood
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
