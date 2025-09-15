import { useState } from 'react';
import { Mood, EnergyLevel, StressLevel, WeekendMood } from '../types';

interface MoodTrackerProps {
  currentMood?: WeekendMood;
  onMoodUpdate: (mood: WeekendMood) => void;
  onClose: () => void;
}

export const MoodTracker = ({ currentMood, onMoodUpdate, onClose }: MoodTrackerProps) => {
  const [mood, setMood] = useState<WeekendMood>(currentMood || {
    overall: 'happy',
    saturday: 'happy',
    sunday: 'happy',
    energyLevel: 'moderate',
    stressLevel: 'low',
    satisfaction: 7
  });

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

  const energyOptions: { value: EnergyLevel; emoji: string; label: string }[] = [
    { value: 'low', emoji: '🪫', label: 'Low Energy' },
    { value: 'moderate', emoji: '🔋', label: 'Moderate' },
    { value: 'high', emoji: '⚡', label: 'High Energy' },
    { value: 'very-high', emoji: '🚀', label: 'Very High' }
  ];

  const stressOptions: { value: StressLevel; emoji: string; label: string }[] = [
    { value: 'low', emoji: '😌', label: 'Low Stress' },
    { value: 'moderate', emoji: '😐', label: 'Moderate' },
    { value: 'high', emoji: '😰', label: 'High Stress' }
  ];

  const handleSave = () => {
    onMoodUpdate(mood);
    onClose();
  };

  const getSatisfactionEmoji = (rating: number) => {
    if (rating <= 2) return '😔';
    if (rating <= 4) return '😐';
    if (rating <= 6) return '🙂';
    if (rating <= 8) return '😊';
    return '🤩';
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content max-w-4xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gradient flex items-center gap-3">
            <span className="floating-element">🎭</span>
            Mood & Energy Tracker
          </h2>
          <button 
            onClick={onClose} 
            className="btn btn-secondary btn-sm interactive-scale"
          >
            <span className="text-lg">✕</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Overall Mood */}
          <div className="glass-card p-6">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <span>🌟</span>
              Overall Weekend Mood
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {moodOptions.map((option) => (
                <button
                  key={option.value}
                  className={`p-4 rounded-xl font-semibold transition-all duration-300 ${
                    mood.overall === option.value
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg transform scale-105'
                      : 'glass-card text-white/80 hover:text-white hover:scale-105'
                  }`}
                  onClick={() => setMood(prev => ({ ...prev, overall: option.value }))}
                >
                  <div className="text-2xl mb-2">{option.emoji}</div>
                  <div className="text-sm">{option.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Daily Moods */}
          <div className="space-y-6">
            {/* Saturday Mood */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span>🌅</span>
                Saturday Mood
              </h3>
              <div className="grid grid-cols-5 gap-2">
                {moodOptions.slice(0, 5).map((option) => (
                  <button
                    key={option.value}
                    className={`p-3 rounded-lg font-semibold transition-all duration-300 ${
                      mood.saturday === option.value
                        ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg transform scale-105'
                        : 'glass-card text-white/80 hover:text-white hover:scale-105'
                    }`}
                    onClick={() => setMood(prev => ({ ...prev, saturday: option.value }))}
                  >
                    <div className="text-xl mb-1">{option.emoji}</div>
                    <div className="text-xs">{option.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Sunday Mood */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span>🌇</span>
                Sunday Mood
              </h3>
              <div className="grid grid-cols-5 gap-2">
                {moodOptions.slice(0, 5).map((option) => (
                  <button
                    key={option.value}
                    className={`p-3 rounded-lg font-semibold transition-all duration-300 ${
                      mood.sunday === option.value
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg transform scale-105'
                        : 'glass-card text-white/80 hover:text-white hover:scale-105'
                    }`}
                    onClick={() => setMood(prev => ({ ...prev, sunday: option.value }))}
                  >
                    <div className="text-xl mb-1">{option.emoji}</div>
                    <div className="text-xs">{option.label}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Energy Level */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <span>⚡</span>
              Energy Level
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {energyOptions.map((option) => (
                <button
                  key={option.value}
                  className={`p-4 rounded-xl font-semibold transition-all duration-300 ${
                    mood.energyLevel === option.value
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg transform scale-105'
                      : 'glass-card text-white/80 hover:text-white hover:scale-105'
                  }`}
                  onClick={() => setMood(prev => ({ ...prev, energyLevel: option.value }))}
                >
                  <div className="text-2xl mb-2">{option.emoji}</div>
                  <div className="text-sm">{option.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Stress Level */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <span>💭</span>
              Stress Level
            </h3>
            <div className="space-y-3">
              {stressOptions.map((option) => (
                <button
                  key={option.value}
                  className={`w-full p-4 rounded-xl font-semibold transition-all duration-300 ${
                    mood.stressLevel === option.value
                      ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg transform scale-105'
                      : 'glass-card text-white/80 hover:text-white hover:scale-105'
                  }`}
                  onClick={() => setMood(prev => ({ ...prev, stressLevel: option.value }))}
                >
                  <div className="flex items-center justify-center gap-3">
                    <span className="text-2xl">{option.emoji}</span>
                    <span>{option.label}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Satisfaction Rating */}
        <div className="glass-card p-6 mt-8">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <span>⭐</span>
            Weekend Satisfaction
          </h3>
          <div className="flex items-center gap-4">
            <span className="text-4xl">{getSatisfactionEmoji(mood.satisfaction)}</span>
            <div className="flex-1">
              <input
                type="range"
                min="1"
                max="10"
                value={mood.satisfaction}
                onChange={(e) => setMood(prev => ({ ...prev, satisfaction: parseInt(e.target.value) }))}
                className="w-full h-3 bg-white/20 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-sm text-white/70 mt-2">
                <span>Very Poor</span>
                <span className="font-bold text-white">{mood.satisfaction}/10</span>
                <span>Amazing</span>
              </div>
            </div>
          </div>
        </div>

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
            Save Mood
          </button>
        </div>
      </div>
    </div>
  );
};

export default MoodTracker;
