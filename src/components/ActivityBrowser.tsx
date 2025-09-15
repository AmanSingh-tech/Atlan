import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Sun, CloudRain, Smile, Zap } from 'lucide-react';
import { Activity, ActivityCategory, Mood } from '../types';
import { activities } from '../data/activities';
import { ActivityCard } from './ActivityCard';

interface ActivityBrowserProps {
  onAddActivity: (activity: Activity, day: 'saturday' | 'sunday') => Promise<boolean>;
  weatherCondition?: string;
  userMood?: string;
}

export const ActivityBrowser = ({ 
  onAddActivity,
  weatherCondition = 'sunny',
  userMood = 'happy'
}: ActivityBrowserProps) => {
  const [selectedCategory, setSelectedCategory] = useState<ActivityCategory | 'all'>('all');
  const [selectedMood, setSelectedMood] = useState<Mood | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDay, setSelectedDay] = useState<'saturday' | 'sunday'>('saturday');
  const [selectedCost, setSelectedCost] = useState('all');
  const [showOutdoorOnly, setShowOutdoorOnly] = useState(false);
  const [showRecommended, setShowRecommended] = useState(false);

  const categories: (ActivityCategory | 'all')[] = [
    'all', 'food', 'outdoor', 'entertainment', 'wellness', 
    'social', 'creative', 'learning', 'relaxation', 'fitness', 'cultural'
  ];

  const moods: (Mood | 'all')[] = [
    'all', 'energetic', 'relaxed', 'happy', 'adventurous', 
    'peaceful', 'social', 'focused'
  ];

  const costLevels = ['all', 'free', 'low', 'medium', 'high'];

  const filteredActivities = useMemo(() => {
    return activities.filter(activity => {
      const matchesCategory = selectedCategory === 'all' || activity.category === selectedCategory;
      const matchesMood = selectedMood === 'all' || activity.mood === selectedMood;
      const matchesSearch = activity.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           activity.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCost = selectedCost === 'all' || activity.cost === selectedCost;
      const matchesOutdoor = !showOutdoorOnly || activity.isOutdoor;
      const matchesWeather = !activity.isOutdoor || 
                            (weatherCondition === 'sunny') || 
                            (weatherCondition === 'rainy' && !activity.isOutdoor);

      // Simple mood-based recommendation
      const isRecommended = !showRecommended || 
                          activity.mood === userMood ||
                          (userMood === 'energetic' && activity.category === 'fitness') ||
                          (userMood === 'relaxed' && activity.category === 'relaxation') ||
                          (userMood === 'social' && activity.category === 'social');
      
      return matchesCategory && matchesMood && matchesSearch && matchesCost && matchesOutdoor && matchesWeather && isRecommended;
    });
  }, [selectedCategory, selectedMood, searchTerm, selectedCost, showOutdoorOnly, showRecommended, weatherCondition, userMood]);

  const handleAddActivity = async (activity: Activity) => {
    try {
      const success = await onAddActivity(activity, selectedDay);
      if (success) {
        console.log(`Added ${activity.name} to ${selectedDay}`);
      }
    } catch (error) {
      console.error('Failed to add activity:', error);
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setSelectedMood('all');
    setSelectedCost('all');
    setShowOutdoorOnly(false);
    setShowRecommended(false);
  };

  const activeFiltersCount = [
    searchTerm !== '',
    selectedCategory !== 'all',
    selectedMood !== 'all',
    selectedCost !== 'all',
    showOutdoorOnly,
    showRecommended
  ].filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="professional-card p-6">
        <div className="flex items-center gap-3 mb-6">
          <Search className="w-5 h-5 text-accent-400" />
          <h2 className="text-xl font-semibold text-white">Browse Activities</h2>
          {activeFiltersCount > 0 && (
            <span className="px-2 py-1 bg-accent-500 text-white text-xs rounded-full">
              {activeFiltersCount} filter{activeFiltersCount !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Search Bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-dark-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search activities..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="professional-input pl-10"
          />
        </div>

        {/* Day Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-dark-300 mb-3">Add to Day</label>
          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedDay('saturday')}
              className={`flex-1 p-3 rounded-lg font-medium transition-all ${
                selectedDay === 'saturday' 
                  ? 'bg-accent-500 text-white' 
                  : 'professional-btn professional-btn-secondary'
              }`}
            >
              Saturday
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedDay('sunday')}
              className={`flex-1 p-3 rounded-lg font-medium transition-all ${
                selectedDay === 'sunday' 
                  ? 'bg-accent-500 text-white' 
                  : 'professional-btn professional-btn-secondary'
              }`}
            >
              Sunday
            </motion.button>
          </div>
        </div>

        {/* Filter Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Category Filter */}
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-2">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as ActivityCategory | 'all')}
              className="professional-input"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === 'all' ? 'All Categories' : category.charAt(0).toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Mood Filter */}
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-2">Mood</label>
            <select
              value={selectedMood}
              onChange={(e) => setSelectedMood(e.target.value as Mood | 'all')}
              className="professional-input"
            >
              {moods.map(mood => (
                <option key={mood} value={mood}>
                  {mood === 'all' ? 'All Moods' : mood.charAt(0).toUpperCase() + mood.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Cost Filter */}
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-2">Cost Level</label>
            <select
              value={selectedCost}
              onChange={(e) => setSelectedCost(e.target.value)}
              className="professional-input"
            >
              {costLevels.map(cost => (
                <option key={cost} value={cost}>
                  {cost === 'all' ? 'All Costs' : cost.charAt(0).toUpperCase() + cost.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Clear Filters */}
          <div className="flex items-end">
            <button
              onClick={clearFilters}
              disabled={activeFiltersCount === 0}
              className="professional-btn professional-btn-secondary w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Filter className="w-4 h-4 mr-2" />
              Clear Filters
            </button>
          </div>
        </div>

        {/* Quick Filters */}
        <div className="flex flex-wrap gap-4 mt-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showOutdoorOnly}
              onChange={(e) => setShowOutdoorOnly(e.target.checked)}
              className="professional-checkbox"
            />
            <Sun className="w-4 h-4 text-yellow-400" />
            <span className="text-sm text-dark-300">Outdoor Only</span>
          </label>
          
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showRecommended}
              onChange={(e) => setShowRecommended(e.target.checked)}
              className="professional-checkbox"
            />
            <Zap className="w-4 h-4 text-accent-400" />
            <span className="text-sm text-dark-300">Recommended</span>
          </label>
        </div>
      </div>

      {/* Weather and Mood Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="professional-card p-4">
          <div className="flex items-center gap-3">
            {weatherCondition === 'sunny' ? (
              <Sun className="w-5 h-5 text-yellow-400" />
            ) : (
              <CloudRain className="w-5 h-5 text-blue-400" />
            )}
            <div>
              <div className="text-sm text-dark-400">Current Weather</div>
              <div className="text-white font-medium capitalize">{weatherCondition}</div>
            </div>
          </div>
        </div>
        
        <div className="professional-card p-4">
          <div className="flex items-center gap-3">
            <Smile className="w-5 h-5 text-accent-400" />
            <div>
              <div className="text-sm text-dark-400">Your Mood</div>
              <div className="text-white font-medium capitalize">{userMood}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-white">
            {filteredActivities.length} Activities Found
          </h3>
          {filteredActivities.length === 0 && (
            <button
              onClick={clearFilters}
              className="text-accent-400 hover:text-accent-300 text-sm"
            >
              Clear filters to see more
            </button>
          )}
        </div>

        <AnimatePresence mode="wait">
          {filteredActivities.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center py-12"
            >
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-white mb-2">No activities found</h3>
              <p className="text-dark-300 mb-4">Try adjusting your filters or search terms</p>
              <button
                onClick={clearFilters}
                className="professional-btn professional-btn-primary"
              >
                Clear All Filters
              </button>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filteredActivities.map((activity, index) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <ActivityCard
                    activity={activity}
                    onAdd={() => handleAddActivity(activity)}
                    showAddButton={true}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ActivityBrowser;
