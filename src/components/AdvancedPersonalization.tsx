import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Settings, Heart, Clock, Zap, Target, Star,
  Coffee, Mountain, 
  Trophy, Lightbulb, Users, Brain, Bookmark
} from 'lucide-react';
import { Activity, UserPreferences, PlanTheme } from '../types';

interface PersonalizationData {
  favoriteCategories: Record<string, number>;
  preferredTimes: Record<string, number>;
  energyPreferences: Record<string, number>;
  moodPatterns: Record<string, number>;
  activityHistory: Activity[];
  planThemes: Record<PlanTheme, number>;
}

interface AdvancedPersonalizationProps {
  isOpen: boolean;
  onClose: () => void;
  currentPreferences: UserPreferences;
  onPreferencesUpdate: (preferences: UserPreferences) => void;
  personalizationData: PersonalizationData;
}

interface PersonalityTrait {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
  color: string;
  relatedCategories: string[];
}

const personalityTraits: PersonalityTrait[] = [
  {
    id: 'adventurous',
    name: 'Adventurous Spirit',
    icon: <Mountain className="w-5 h-5" />,
    description: 'Loves outdoor activities and new experiences',
    color: 'from-orange-500 to-red-500',
    relatedCategories: ['outdoor', 'adventure', 'travel']
  },
  {
    id: 'creative',
    name: 'Creative Mind',
    icon: <Lightbulb className="w-5 h-5" />,
    description: 'Enjoys artistic and creative pursuits',
    color: 'from-purple-500 to-pink-500',
    relatedCategories: ['creative', 'art', 'learning']
  },
  {
    id: 'social',
    name: 'Social Butterfly',
    icon: <Users className="w-5 h-5" />,
    description: 'Thrives in social settings and group activities',
    color: 'from-blue-500 to-teal-500',
    relatedCategories: ['social', 'entertainment', 'food']
  },
  {
    id: 'wellness',
    name: 'Wellness Focused',
    icon: <Heart className="w-5 h-5" />,
    description: 'Prioritizes health and self-care',
    color: 'from-green-500 to-emerald-500',
    relatedCategories: ['wellness', 'relaxation', 'fitness']
  },
  {
    id: 'intellectual',
    name: 'Knowledge Seeker',
    icon: <Brain className="w-5 h-5" />,
    description: 'Loves learning and intellectual challenges',
    color: 'from-indigo-500 to-purple-500',
    relatedCategories: ['learning', 'culture', 'reading']
  },
  {
    id: 'homebody',
    name: 'Comfort Lover',
    icon: <Coffee className="w-5 h-5" />,
    description: 'Enjoys cozy, home-based activities',
    color: 'from-amber-500 to-orange-500',
    relatedCategories: ['relaxation', 'entertainment', 'food']
  }
];

export const AdvancedPersonalization: React.FC<AdvancedPersonalizationProps> = ({
  isOpen,
  onClose,
  currentPreferences,
  onPreferencesUpdate,
  personalizationData
}) => {
  const [activeTab, setActiveTab] = useState<'traits' | 'preferences' | 'insights' | 'recommendations'>('traits');
  const [selectedTraits, setSelectedTraits] = useState<string[]>([]);
  const [preferences, setPreferences] = useState(currentPreferences);

  useEffect(() => {
    setPreferences(currentPreferences);
  }, [currentPreferences]);

  const handleTraitToggle = (traitId: string) => {
    setSelectedTraits(prev => 
      prev.includes(traitId) 
        ? prev.filter(id => id !== traitId)
        : [...prev, traitId]
    );
  };

  const generateInsights = () => {
    const { favoriteCategories, preferredTimes, energyPreferences } = personalizationData;
    
    const topCategory = Object.entries(favoriteCategories)
      .sort(([,a], [,b]) => b - a)[0];
    
    const preferredTime = Object.entries(preferredTimes)
      .sort(([,a], [,b]) => b - a)[0];
    
    const energyLevel = Object.entries(energyPreferences)
      .sort(([,a], [,b]) => b - a)[0];

    return {
      topCategory: topCategory?.[0] || 'outdoor',
      preferredTime: preferredTime?.[0] || 'morning',
      energyLevel: energyLevel?.[0] || 'moderate',
      planningStyle: getplanningStyle(),
      weekendPersonality: getWeekendPersonality()
    };
  };

  const getplanningStyle = () => {
    const totalActivities = Object.values(personalizationData.favoriteCategories).reduce((a, b) => a + b, 0);
    if (totalActivities > 20) return 'Detailed Planner';
    if (totalActivities > 10) return 'Balanced Planner';
    return 'Spontaneous Planner';
  };

  const getWeekendPersonality = () => {
    const { favoriteCategories } = personalizationData;
    const outdoorScore = (favoriteCategories.outdoor || 0) + (favoriteCategories.adventure || 0);
    const socialScore = (favoriteCategories.social || 0) + (favoriteCategories.entertainment || 0);
    const relaxationScore = (favoriteCategories.relaxation || 0) + (favoriteCategories.wellness || 0);
    
    if (outdoorScore > socialScore && outdoorScore > relaxationScore) return 'Adventure Seeker';
    if (socialScore > relaxationScore) return 'Social Connector';
    return 'Mindful Relaxer';
  };

  const generateRecommendations = () => {
    const insights = generateInsights();
    const recommendations = [];

    // Time-based recommendations
    if (insights.preferredTime === 'morning') {
      recommendations.push({
        type: 'timing',
        title: 'Morning Person Detected!',
        description: 'Consider scheduling high-energy activities like hiking or workouts in the morning.',
        icon: <Clock className="w-5 h-5" />
      });
    }

    // Category-based recommendations
    if (insights.topCategory === 'outdoor') {
      recommendations.push({
        type: 'activity',
        title: 'Outdoor Enthusiast',
        description: 'Try combining outdoor activities - hiking followed by a picnic, or cycling to a farmer\'s market.',
        icon: <Mountain className="w-5 h-5" />
      });
    }

    // Energy-based recommendations
    if (insights.energyLevel === 'high') {
      recommendations.push({
        type: 'energy',
        title: 'High Energy Weekend',
        description: 'Balance intense activities with short rest periods. Consider multi-activity days.',
        icon: <Zap className="w-5 h-5" />
      });
    }

    return recommendations;
  };

  const insights = generateInsights();
  const recommendations = generateRecommendations();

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
        className="bg-gray-900 rounded-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden shadow-2xl border border-gray-700"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Advanced Personalization</h2>
                <p className="text-purple-100">Customize your weekend experience</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors text-white"
            >
              ×
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="flex space-x-1 mt-6 bg-black/20 rounded-lg p-1">
            {[
              { id: 'traits', label: 'Personality', icon: <Star className="w-4 h-4" /> },
              { id: 'preferences', label: 'Preferences', icon: <Settings className="w-4 h-4" /> },
              { id: 'insights', label: 'Insights', icon: <Target className="w-4 h-4" /> },
              { id: 'recommendations', label: 'Recommendations', icon: <Bookmark className="w-4 h-4" /> }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all ${
                  activeTab === tab.id 
                    ? 'bg-white text-purple-600 shadow-lg' 
                    : 'text-white hover:bg-white/10'
                }`}
              >
                {tab.icon}
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          <AnimatePresence mode="wait">
            {activeTab === 'traits' && (
              <motion.div
                key="traits"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">Your Weekend Personality</h3>
                  <p className="text-gray-400 mb-6">Select traits that best describe your ideal weekend style</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {personalityTraits.map(trait => (
                    <motion.div
                      key={trait.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        selectedTraits.includes(trait.id)
                          ? 'border-purple-500 bg-purple-500/10'
                          : 'border-gray-600 hover:border-gray-500 bg-gray-800'
                      }`}
                      onClick={() => handleTraitToggle(trait.id)}
                    >
                      <div className={`inline-flex p-2 rounded-lg bg-gradient-to-r ${trait.color} text-white mb-3`}>
                        {trait.icon}
                      </div>
                      <h4 className="font-semibold text-white mb-1">{trait.name}</h4>
                      <p className="text-sm text-gray-400 mb-3">{trait.description}</p>
                      <div className="flex flex-wrap gap-1">
                        {trait.relatedCategories.map(category => (
                          <span
                            key={category}
                            className="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded-md"
                          >
                            {category}
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'insights' && (
              <motion.div
                key="insights"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">Your Weekend Insights</h3>
                  <p className="text-gray-400 mb-6">Data-driven insights about your weekend patterns</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-4 rounded-xl text-white">
                    <Trophy className="w-8 h-8 mb-3 opacity-80" />
                    <h4 className="font-semibold mb-1">Top Category</h4>
                    <p className="text-xl font-bold capitalize">{insights.topCategory}</p>
                  </div>

                  <div className="bg-gradient-to-br from-green-600 to-green-700 p-4 rounded-xl text-white">
                    <Clock className="w-8 h-8 mb-3 opacity-80" />
                    <h4 className="font-semibold mb-1">Preferred Time</h4>
                    <p className="text-xl font-bold capitalize">{insights.preferredTime}</p>
                  </div>

                  <div className="bg-gradient-to-br from-orange-600 to-orange-700 p-4 rounded-xl text-white">
                    <Zap className="w-8 h-8 mb-3 opacity-80" />
                    <h4 className="font-semibold mb-1">Energy Level</h4>
                    <p className="text-xl font-bold capitalize">{insights.energyLevel}</p>
                  </div>

                  <div className="bg-gradient-to-br from-purple-600 to-purple-700 p-4 rounded-xl text-white">
                    <User className="w-8 h-8 mb-3 opacity-80" />
                    <h4 className="font-semibold mb-1">Style</h4>
                    <p className="text-xl font-bold">{insights.planningStyle}</p>
                  </div>
                </div>

                <div className="bg-gray-800 rounded-xl p-6">
                  <h4 className="text-lg font-semibold text-white mb-4">Weekend Personality Profile</h4>
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
                      <Star className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h5 className="text-xl font-bold text-white">{insights.weekendPersonality}</h5>
                      <p className="text-gray-400">Your dominant weekend style based on activity patterns</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'recommendations' && (
              <motion.div
                key="recommendations"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">Personalized Recommendations</h3>
                  <p className="text-gray-400 mb-6">Smart suggestions based on your preferences and patterns</p>
                </div>

                <div className="space-y-4">
                  {recommendations.map((rec, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-gray-800 rounded-xl p-4 border border-gray-700"
                    >
                      <div className="flex items-start space-x-4">
                        <div className="p-2 bg-purple-600 rounded-lg text-white">
                          {rec.icon}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-white mb-1">{rec.title}</h4>
                          <p className="text-gray-400">{rec.description}</p>
                          <span className="inline-block mt-2 px-3 py-1 bg-purple-600/20 text-purple-400 text-sm rounded-full">
                            {rec.type}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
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
              onClick={() => {
                // Update preferences with selected traits
                const updatedPreferences = {
                  ...preferences,
                  personalityTraits: selectedTraits
                };
                onPreferencesUpdate(updatedPreferences);
                onClose();
              }}
              className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
            >
              Save Preferences
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
