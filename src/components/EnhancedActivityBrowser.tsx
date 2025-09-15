import { useState, useMemo } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Sun, CloudRain, Smile, GripVertical, Plus } from 'lucide-react';
import { Activity, ActivityCategory, Mood } from '../types';
import { activities } from '../data/activities';

interface DraggableActivityItemProps {
  activity: Activity;
  onAddActivity?: (activity: Activity, day: 'saturday' | 'sunday') => void;
  selectedDay: 'saturday' | 'sunday';
}

const DraggableActivityItem: React.FC<DraggableActivityItemProps> = ({
  activity,
  onAddActivity,
  selectedDay
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: `activity-${activity.id}`,
    data: {
      type: 'new-activity',
      activity,
    },
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    zIndex: isDragging ? 1000 : 'auto',
  } : undefined;

  const getCategoryColor = (category: string) => {
    const colors = {
      outdoor: 'bg-green-500/20 border-green-500/30 text-green-400',
      indoor: 'bg-blue-500/20 border-blue-500/30 text-blue-400',
      fitness: 'bg-red-500/20 border-red-500/30 text-red-400',
      culture: 'bg-purple-500/20 border-purple-500/30 text-purple-400',
      food: 'bg-orange-500/20 border-orange-500/30 text-orange-400',
      relaxation: 'bg-indigo-500/20 border-indigo-500/30 text-indigo-400',
    };
    return colors[category as keyof typeof colors] || 'bg-dark-700 border-dark-600 text-dark-300';
  };

  const getCostIcon = (cost: string) => {
    switch (cost) {
      case 'free': return '🆓';
      case 'low': return '💵';
      case 'medium': return '💰';
      case 'high': return '💎';
      default: return '💵';
    }
  };

  const getEnergyIcon = (energyLevel?: string) => {
    switch (energyLevel) {
      case 'low': return '🟢';
      case 'moderate': return '🟡';
      case 'high': return '🟠';
      case 'very-high': return '🔴';
      default: return '⚪';
    }
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={`
        professional-card group transition-all duration-200 cursor-grab active:cursor-grabbing
        ${isDragging ? 'opacity-50 shadow-2xl scale-105' : 'hover:shadow-lg hover:-translate-y-1'}
      `}
      whileHover={{ scale: isDragging ? 1 : 1.02 }}
    >
      {/* Drag Handle */}
      <div 
        {...attributes}
        {...listeners}
        className="absolute left-2 top-3 text-dark-500 hover:text-accent-400 transition-colors cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100"
      >
        <GripVertical className="w-4 h-4" />
      </div>

      <div className="pl-8 pr-4 py-4">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          <span className="text-2xl flex-shrink-0">{activity.icon}</span>
          <div className="flex-1 min-w-0">
            <h4 className="text-white font-medium text-lg truncate">
              {activity.name}
            </h4>
            <p className="text-dark-300 text-sm line-clamp-2 mt-1">
              {activity.description}
            </p>
          </div>
        </div>

        {/* Details */}
        <div className="flex items-center gap-4 mb-3 text-sm">
          <div className="flex items-center gap-1 text-accent-400">
            <span>{activity.duration}h</span>
          </div>
          <div className="flex items-center gap-1">
            <span>{getCostIcon(activity.cost)}</span>
            <span className="text-dark-400 capitalize">{activity.cost}</span>
          </div>
          {activity.energyLevel && (
            <div className="flex items-center gap-1">
              <span>{getEnergyIcon(activity.energyLevel)}</span>
              <span className="text-dark-400 capitalize">{activity.energyLevel}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between">
          {/* Category Badge */}
          <span className={`
            px-2 py-1 rounded-full text-xs border font-medium
            ${getCategoryColor(activity.category)}
          `}>
            {activity.category}
          </span>

          {/* Add Button */}
          {onAddActivity && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onAddActivity(activity, selectedDay);
              }}
              className="professional-btn professional-btn-primary text-sm opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add to {selectedDay === 'saturday' ? 'Sat' : 'Sun'}
            </button>
          )}
        </div>

        {/* Outdoor/Indoor Indicator */}
        <div className="absolute top-2 right-2 text-xs">
          {activity.isOutdoor ? (
            <span className="text-green-400" title="Outdoor Activity">🌳</span>
          ) : (
            <span className="text-blue-400" title="Indoor Activity">🏠</span>
          )}
        </div>

        {/* Drag Effect */}
        {isDragging && (
          <div className="absolute inset-0 bg-gradient-to-r from-accent-500/20 to-transparent rounded-lg pointer-events-none" />
        )}
      </div>
    </motion.div>
  );
};

interface EnhancedActivityBrowserProps {
  onAddActivity: (activity: Activity, day?: 'saturday' | 'sunday') => Promise<boolean>;
  weatherCondition?: string;
  userMood?: string;
  selectedDay?: 'saturday' | 'sunday';
  onDayChange?: (day: 'saturday' | 'sunday') => void;
}

export const EnhancedActivityBrowser: React.FC<EnhancedActivityBrowserProps> = ({ 
  onAddActivity,
  weatherCondition = 'sunny',
  userMood = 'happy',
  selectedDay = 'saturday',
  onDayChange
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ActivityCategory | 'all'>('all');
  const [selectedMood, setSelectedMood] = useState<Mood | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCost, setSelectedCost] = useState('all');
  const [showOutdoorOnly, setShowOutdoorOnly] = useState(false);
  const [showRecommended, setShowRecommended] = useState(false);
  const [currentDay, setCurrentDay] = useState<'saturday' | 'sunday'>(selectedDay);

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

  const handleAddActivity = async (activity: Activity, day: 'saturday' | 'sunday') => {
    try {
      const success = await onAddActivity(activity, day);
      if (success) {
        console.log(`Added ${activity.name} to ${day}`);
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
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Search className="w-5 h-5 text-accent-400" />
            <h2 className="text-xl font-semibold text-white">Browse Activities</h2>
            <span className="text-sm text-dark-400">Drag activities to your schedule</span>
            {activeFiltersCount > 0 && (
              <span className="px-2 py-1 bg-accent-500 text-white text-xs rounded-full">
                {activeFiltersCount} filter{activeFiltersCount !== 1 ? 's' : ''}
              </span>
            )}
          </div>
          
          {/* Day Selector */}
          <div className="flex bg-dark-800 rounded-lg p-1 border border-dark-600">
            <button
              onClick={() => {
                setCurrentDay('saturday');
                if (onDayChange) onDayChange('saturday');
              }}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                selectedDay === 'saturday'
                  ? 'bg-accent-500 text-white shadow-lg'
                  : 'text-dark-300 hover:text-white hover:bg-dark-700'
              }`}
            >
              🌅 Saturday
            </button>
            <button
              onClick={() => {
                setCurrentDay('sunday');
                if (onDayChange) onDayChange('sunday');
              }}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                selectedDay === 'sunday'
                  ? 'bg-purple-500 text-white shadow-lg'
                  : 'text-dark-300 hover:text-white hover:bg-dark-700'
              }`}
            >
              🌇 Sunday
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-dark-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search activities..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-dark-700 border border-dark-600 rounded-lg text-white placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-accent-500"
          />
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
          {/* Category Filter */}
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-2">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as ActivityCategory | 'all')}
              className="w-full bg-dark-700 border border-dark-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-accent-500 text-sm"
            >
              {categories.map(category => (
                <option key={category} value={category} className="capitalize">
                  {category}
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
              className="w-full bg-dark-700 border border-dark-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-accent-500 text-sm"
            >
              {moods.map(mood => (
                <option key={mood} value={mood} className="capitalize">
                  {mood}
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
              className="w-full bg-dark-700 border border-dark-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-accent-500 text-sm"
            >
              {costLevels.map(cost => (
                <option key={cost} value={cost} className="capitalize">
                  {cost}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Toggle Filters */}
        <div className="flex flex-wrap gap-4 mb-4">
          <button
            onClick={() => setShowOutdoorOnly(!showOutdoorOnly)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              showOutdoorOnly
                ? 'bg-accent-500 text-white'
                : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
            }`}
          >
            <Sun className="w-4 h-4" />
            Outdoor Only
          </button>

          <button
            onClick={() => setShowRecommended(!showRecommended)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              showRecommended
                ? 'bg-accent-500 text-white'
                : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
            }`}
          >
            <Smile className="w-4 h-4" />
            Recommended
          </button>

          {activeFiltersCount > 0 && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-2 px-3 py-2 bg-dark-600 text-dark-300 hover:bg-dark-500 rounded-lg text-sm font-medium transition-colors"
            >
              <Filter className="w-4 h-4" />
              Clear Filters
            </button>
          )}
        </div>

        {/* Results Summary */}
        <div className="flex items-center justify-between text-sm text-dark-400">
          <span>{filteredActivities.length} activities found</span>
          <div className="flex items-center gap-2">
            {weatherCondition === 'sunny' && <Sun className="w-4 h-4 text-yellow-400" />}
            {weatherCondition === 'rainy' && <CloudRain className="w-4 h-4 text-blue-400" />}
            <span>Weather: {weatherCondition}</span>
          </div>
        </div>
      </div>

      {/* Activities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence>
          {filteredActivities.map((activity, index) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.05 }}
            >
              <DraggableActivityItem
                activity={activity}
                onAddActivity={handleAddActivity}
                selectedDay={selectedDay}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* No Results */}
      {filteredActivities.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12 text-dark-400"
        >
          <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium mb-2">No activities found</h3>
          <p className="text-sm">Try adjusting your filters or search terms</p>
          {activeFiltersCount > 0 && (
            <button
              onClick={clearFilters}
              className="mt-4 professional-btn professional-btn-secondary text-sm"
            >
              Clear all filters
            </button>
          )}
        </motion.div>
      )}
    </div>
  );
};
