import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain, Sparkles, Target, TrendingUp, Clock, 
  MapPin, Star, Heart,
  Shuffle
} from 'lucide-react';
import { Activity, WeekendPlan, UserPreferences, PlanTheme } from '../types';
import { getCategoryIcon, getCategoryColors } from './VisualComponents';

interface SmartRecommendationEngineProps {
  isOpen: boolean;
  onClose: () => void;
  activities: Activity[];
  userPreferences: UserPreferences;
  currentPlan: WeekendPlan;
  planHistory: WeekendPlan[];
  onActivitySelect: (activity: Activity) => void;
}

interface RecommendationScore {
  activity: Activity;
  score: number;
  reasons: string[];
  category: 'perfect-match' | 'trending' | 'discovery' | 'balanced';
}

const recommendationCategories = {
  'perfect-match': {
    name: 'Perfect Match',
    icon: <Target className="w-5 h-5" />,
    description: 'Activities tailored to your preferences',
    color: 'from-green-500 to-emerald-600'
  },
  'trending': {
    name: 'Trending',
    icon: <TrendingUp className="w-5 h-5" />,
    description: 'Popular activities you might enjoy',
    color: 'from-orange-500 to-red-500'
  },
  'discovery': {
    name: 'Discovery',
    icon: <Sparkles className="w-5 h-5" />,
    description: 'New experiences to explore',
    color: 'from-purple-500 to-pink-500'
  },
  'balanced': {
    name: 'Balance',
    icon: <Heart className="w-5 h-5" />,
    description: 'Activities to round out your weekend',
    color: 'from-blue-500 to-teal-500'
  }
};

export const SmartRecommendationEngine: React.FC<SmartRecommendationEngineProps> = ({
  isOpen,
  onClose,
  activities,
  userPreferences,
  currentPlan,
  planHistory,
  onActivitySelect
}) => {
  const [recommendations, setRecommendations] = useState<RecommendationScore[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isGenerating, setIsGenerating] = useState(false);

  const generateRecommendations = async () => {
    setIsGenerating(true);
    
    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const scored = activities.map(activity => calculateActivityScore(activity));
    const sortedRecommendations = scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 20);
    
    setRecommendations(sortedRecommendations);
    setIsGenerating(false);
  };

  const calculateActivityScore = (activity: Activity): RecommendationScore => {
    let score = 0;
    const reasons: string[] = [];
    let category: RecommendationScore['category'] = 'discovery';

    // User preference matching
    if (userPreferences.favoriteCategories.includes(activity.category)) {
      score += 30;
      reasons.push('Matches your favorite categories');
      category = 'perfect-match';
    }

    // Theme compatibility
    const themeCompatibility = getThemeCompatibility(activity, currentPlan.theme);
    score += themeCompatibility * 10;
    if (themeCompatibility > 0.7) {
      reasons.push(`Perfect for ${currentPlan.theme} theme`);
    }

    // Historical preferences
    const historicalScore = getHistoricalPreference(activity);
    score += historicalScore;
    if (historicalScore > 15) {
      reasons.push('Based on your activity history');
      category = 'perfect-match';
    }

    // Current plan balance
    const balanceScore = getBalanceScore(activity);
    score += balanceScore;
    if (balanceScore > 10) {
      reasons.push('Balances your current plan');
      category = 'balanced';
    }

    // Trending activities (simulated)
    const trendingScore = Math.random() * 10;
    if (trendingScore > 7) {
      score += 15;
      reasons.push('Trending this weekend');
      category = 'trending';
    }

    // Time-based recommendations
    const timeScore = getTimeBasedScore(activity);
    score += timeScore;
    if (timeScore > 8) {
      reasons.push('Great for your preferred time');
    }

    // Energy level matching
    const energyScore = getEnergyLevelScore(activity);
    score += energyScore;
    if (energyScore > 5) {
      reasons.push('Matches your energy level');
    }

    // Avoid duplicates
    const isDuplicate = [...currentPlan.saturday, ...currentPlan.sunday]
      .some(item => item.activity.id === activity.id);
    if (isDuplicate) {
      score -= 50;
    }

    // New discovery bonus
    const isNewActivity = !planHistory.some(plan => 
      [...plan.saturday, ...plan.sunday].some(item => item.activity.id === activity.id)
    );
    if (isNewActivity) {
      score += 8;
      reasons.push('New experience for you');
      if (category === 'discovery') category = 'discovery';
    }

    return {
      activity,
      score: Math.max(0, score),
      reasons: reasons.slice(0, 3), // Limit to top 3 reasons
      category
    };
  };

  const getThemeCompatibility = (activity: Activity, theme: PlanTheme): number => {
    const compatibility: Partial<Record<PlanTheme, Record<string, number>>> = {
      lazy: { relaxation: 0.9, wellness: 0.7, food: 0.8, entertainment: 0.6 },
      adventurous: { outdoor: 0.9, adventure: 0.9, fitness: 0.8, cultural: 0.6 },
      family: { social: 0.9, food: 0.8, entertainment: 0.7, outdoor: 0.6 },
      romantic: { food: 0.9, entertainment: 0.7, wellness: 0.8, cultural: 0.6 },
      productive: { learning: 0.9, creative: 0.8, wellness: 0.6, fitness: 0.7 },
      social: { social: 0.9, entertainment: 0.8, food: 0.7, outdoor: 0.6 },
      wellness: { wellness: 0.9, relaxation: 0.8, fitness: 0.8, outdoor: 0.7 }
    };

    return compatibility[theme]?.[activity.category] || 0.3;
  };

  const getHistoricalPreference = (activity: Activity): number => {
    const categoryCount = planHistory.reduce((count, plan) => {
      const activityCount = [...plan.saturday, ...plan.sunday]
        .filter(item => item.activity.category === activity.category).length;
      return count + activityCount;
    }, 0);

    return Math.min(categoryCount * 3, 20);
  };

  const getBalanceScore = (activity: Activity): number => {
    const currentCategories = [...currentPlan.saturday, ...currentPlan.sunday]
      .map(item => item.activity.category);
    
    const categoryCount = currentCategories.filter(cat => cat === activity.category).length;
    
    // Bonus for new categories, penalty for over-represented ones
    if (categoryCount === 0) return 15;
    if (categoryCount === 1) return 5;
    if (categoryCount >= 3) return -10;
    return 0;
  };

  const getTimeBasedScore = (activity: Activity): number => {
    // Simulate time-based preferences (morning, afternoon, evening)
    const currentHour = new Date().getHours();
    if (currentHour < 12 && activity.category === 'fitness') return 10;
    if (currentHour >= 12 && currentHour < 18 && activity.category === 'outdoor') return 8;
    if (currentHour >= 18 && activity.category === 'entertainment') return 6;
    return Math.random() * 5;
  };

  const getEnergyLevelScore = (activity: Activity): number => {
    // Match activity energy requirements with user's energy
    const highEnergyCategories = ['fitness', 'outdoor', 'adventure'];
    const lowEnergyCategories = ['relaxation', 'wellness', 'entertainment'];
    
    if (userPreferences.energyPreference === 'high' && highEnergyCategories.includes(activity.category)) {
      return 8;
    }
    if (userPreferences.energyPreference === 'low' && lowEnergyCategories.includes(activity.category)) {
      return 8;
    }
    return 3;
  };

  const filteredRecommendations = recommendations.filter(rec => {
    if (selectedCategory !== 'all' && rec.category !== selectedCategory) return false;
    return true;
  });

  const groupedRecommendations = filteredRecommendations.reduce((groups, rec) => {
    if (!groups[rec.category]) groups[rec.category] = [];
    groups[rec.category].push(rec);
    return groups;
  }, {} as Record<string, RecommendationScore[]>);

  useEffect(() => {
    if (isOpen) {
      generateRecommendations();
    }
  }, [isOpen, currentPlan, userPreferences]);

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
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Smart Recommendations</h2>
                <p className="text-purple-100">AI-powered activity suggestions for your weekend</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={generateRecommendations}
                disabled={isGenerating}
                className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors text-white disabled:opacity-50 flex items-center space-x-2"
              >
                <Shuffle className="w-4 h-4" />
                <span>{isGenerating ? 'Generating...' : 'Refresh'}</span>
              </button>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors text-white"
              >
                ×
              </button>
            </div>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2 mt-6">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1 rounded-full text-sm transition-all ${
                selectedCategory === 'all'
                  ? 'bg-white text-purple-600'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              All
            </button>
            {Object.entries(recommendationCategories).map(([key, cat]) => (
              <button
                key={key}
                onClick={() => setSelectedCategory(key)}
                className={`px-3 py-1 rounded-full text-sm transition-all flex items-center space-x-1 ${
                  selectedCategory === key
                    ? 'bg-white text-purple-600'
                    : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                {cat.icon}
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {isGenerating ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full"
              />
              <p className="text-gray-400">Analyzing your preferences...</p>
            </div>
          ) : (
            <AnimatePresence>
              <div className="space-y-8">
                {Object.entries(groupedRecommendations).map(([categoryKey, recs]) => {
                  const categoryInfo = recommendationCategories[categoryKey as keyof typeof recommendationCategories];
                  if (!categoryInfo || recs.length === 0) return null;

                  return (
                    <motion.div
                      key={categoryKey}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4"
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg bg-gradient-to-r ${categoryInfo.color} text-white`}>
                          {categoryInfo.icon}
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white">{categoryInfo.name}</h3>
                          <p className="text-sm text-gray-400">{categoryInfo.description}</p>
                        </div>
                        <div className="px-2 py-1 bg-gray-700 rounded-full text-xs text-gray-300">
                          {recs.length} suggestions
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {recs.slice(0, 6).map((rec, index) => {
                          const categoryColors = getCategoryColors(rec.activity.category);
                          const CategoryIcon = getCategoryIcon(rec.activity.category);

                          return (
                            <motion.div
                              key={rec.activity.id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.1 }}
                              className="bg-gray-800 rounded-xl p-4 border border-gray-700 hover:border-purple-500/50 transition-all cursor-pointer group"
                              onClick={() => onActivitySelect(rec.activity)}
                            >
                              <div className="flex items-start justify-between mb-3">
                                <div className={`p-2 rounded-lg ${categoryColors.bg}`}>
                                  <CategoryIcon className={`w-5 h-5 ${categoryColors.text}`} />
                                </div>
                                <div className="flex items-center space-x-1">
                                  <Star className="w-4 h-4 text-yellow-400" />
                                  <span className="text-sm font-medium text-white">
                                    {Math.round(rec.score)}
                                  </span>
                                </div>
                              </div>

                              <h4 className="font-semibold text-white mb-2 group-hover:text-purple-400 transition-colors">
                                {rec.activity.name}
                              </h4>

                                <div className="flex items-center space-x-4 text-sm text-gray-400 mb-3">
                                  <div className="flex items-center space-x-1">
                                    <Clock className="w-3 h-3" />
                                    <span>{rec.activity.duration}h</span>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <MapPin className="w-3 h-3" />
                                    <span>Various locations</span>
                                  </div>
                                </div>                              <div className="space-y-1">
                                {rec.reasons.map((reason, i) => (
                                  <div key={i} className="flex items-center space-x-2 text-xs text-gray-400">
                                    <div className="w-1 h-1 bg-purple-400 rounded-full" />
                                    <span>{reason}</span>
                                  </div>
                                ))}
                              </div>

                              <div className="mt-3 pt-3 border-t border-gray-700">
                                <button className="w-full py-2 bg-purple-600/20 hover:bg-purple-600/40 text-purple-400 rounded-lg transition-colors text-sm font-medium">
                                  Add to Schedule
                                </button>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </AnimatePresence>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
