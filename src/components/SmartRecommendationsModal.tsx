import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, Sparkles, Cloud, Calendar, RefreshCw, X, Filter,
  Thermometer, Droplets, Wind, Star, Clock, DollarSign
} from 'lucide-react';
import { Activity, ActivityCategory } from '../types';
import { 
  smartRecommendationsService, 
  SmartRecommendationResult, 
  SmartRecommendationOptions 
} from '../services/smartRecommendationsService';
import { locationService, LocationCoords } from '../services/locationService';
import toast from 'react-hot-toast';

interface SmartRecommendationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectActivity: (activity: Activity) => void;
  userPreferences?: {
    favoriteCategories?: ActivityCategory[];
    budget?: 'free' | 'low' | 'medium' | 'high';
  };
}

export const SmartRecommendationsModal: React.FC<SmartRecommendationsModalProps> = ({
  isOpen,
  onClose,
  onSelectActivity,
  userPreferences
}) => {
  const [recommendations, setRecommendations] = useState<SmartRecommendationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [userLocation, setUserLocation] = useState<LocationCoords | null>(null);
  const [activeTab, setActiveTab] = useState<'mixed' | 'places' | 'events' | 'weather'>('mixed');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<SmartRecommendationOptions['preferences']>({
    budget: userPreferences?.budget || 'medium',
    radius: 10,
    includeEvents: true,
    includeWeatherRecommendations: true,
    favoriteCategories: userPreferences?.favoriteCategories || []
  });

  useEffect(() => {
    if (isOpen) {
      loadRecommendations();
    }
  }, [isOpen]);

  const loadRecommendations = async () => {
    setIsLoading(true);
    try {
      // Request location permission
      const hasPermission = await locationService.requestLocationPermission();
      if (!hasPermission) {
        toast('Using default location. Enable location access for better recommendations.', {
          icon: '📍',
          duration: 4000
        });
      }

      // Get user location
      const location = await locationService.getLocationWithFallback();
      setUserLocation(location);

      // Get smart recommendations
      const result = await smartRecommendationsService.getSmartRecommendations({
        userLocation: location,
        preferences: filters,
        timeframe: {
          saturday: true,
          sunday: true
        }
      });

      setRecommendations(result);
      toast.success('Smart recommendations loaded!');
    } catch (error) {
      console.error('Error loading recommendations:', error);
      toast.error('Failed to load recommendations. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefreshRecommendations = async () => {
    if (!userLocation) return;
    
    setIsLoading(true);
    try {
      const result = await smartRecommendationsService.refreshRecommendations({
        userLocation,
        preferences: filters
      });
      setRecommendations(result);
      toast.success('Recommendations refreshed!');
    } catch (error) {
      toast.error('Failed to refresh recommendations.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectActivity = (activity: Activity) => {
    onSelectActivity(activity);
    toast.success(`Added "${activity.name}" to your options!`);
  };

  const getTabData = () => {
    if (!recommendations) return [];
    
    switch (activeTab) {
      case 'mixed':
        return recommendations.recommendations.mixed;
      case 'places':
        return recommendations.recommendations.nearbyPlaces;
      case 'events':
        return recommendations.recommendations.localEvents;
      case 'weather':
        return recommendations.recommendations.weatherBased;
      default:
        return recommendations.recommendations.mixed;
    }
  };

  const renderWeatherInfo = () => {
    if (!recommendations?.weather) return null;

    const { saturday, sunday } = recommendations.weather;

    return (
      <div className="bg-gray-800 rounded-lg p-4 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-white flex items-center">
            <Cloud className="w-5 h-5 mr-2" />
            Weekend Weather
          </h3>
          <span className="text-sm text-gray-400">
            {recommendations.location.displayName}
          </span>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-700 rounded-lg p-3">
            <div className="text-sm font-medium text-gray-300 mb-1">Saturday</div>
            <div className="flex items-center space-x-2">
              <Thermometer className="w-4 h-4 text-orange-400" />
              <span className="text-white">{saturday.temperature}°C</span>
              <Droplets className="w-4 h-4 text-blue-400 ml-2" />
              <span className="text-white">{saturday.precipitation}%</span>
            </div>
            <div className="text-xs text-gray-400 mt-1 capitalize">{saturday.condition}</div>
          </div>
          
          <div className="bg-gray-700 rounded-lg p-3">
            <div className="text-sm font-medium text-gray-300 mb-1">Sunday</div>
            <div className="flex items-center space-x-2">
              <Thermometer className="w-4 h-4 text-orange-400" />
              <span className="text-white">{sunday.temperature}°C</span>
              <Droplets className="w-4 h-4 text-blue-400 ml-2" />
              <span className="text-white">{sunday.precipitation}%</span>
            </div>
            <div className="text-xs text-gray-400 mt-1 capitalize">{sunday.condition}</div>
          </div>
        </div>
        
        <div className="mt-3 p-2 bg-blue-600 bg-opacity-20 rounded text-sm text-blue-300">
          {recommendations.insights.weatherSuitability}
        </div>
      </div>
    );
  };

  const renderInsights = () => {
    if (!recommendations) return null;

    const { insights } = recommendations;

    return (
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-green-600 bg-opacity-20 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-green-400">{insights.budgetFriendly}</div>
          <div className="text-xs text-green-300">Budget Friendly</div>
        </div>
        
        <div className="bg-blue-600 bg-opacity-20 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-blue-400">{insights.outdoorActivities}</div>
          <div className="text-xs text-blue-300">Outdoor Options</div>
        </div>
        
        <div className="bg-purple-600 bg-opacity-20 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-purple-400">{insights.eventCount}</div>
          <div className="text-xs text-purple-300">Local Events</div>
        </div>
      </div>
    );
  };

  const renderActivityCard = (activity: Activity) => (
    <motion.div
      key={activity.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-gray-800 rounded-lg p-4 border border-gray-700 hover:border-blue-500 transition-colors cursor-pointer"
      onClick={() => handleSelectActivity(activity)}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center space-x-2">
          <span className="text-2xl">{activity.icon}</span>
          <div>
            <h4 className="font-semibold text-white text-sm">{activity.name}</h4>
            <div className="text-xs text-gray-400 capitalize">{activity.category}</div>
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <Star className="w-3 h-3 text-yellow-400" />
          <span className="text-xs text-gray-300">{activity.rating?.toFixed(1)}</span>
        </div>
      </div>
      
      <p className="text-xs text-gray-300 mb-3 line-clamp-2">{activity.description}</p>
      
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1">
            <Clock className="w-3 h-3 text-gray-400" />
            <span className="text-gray-300">{activity.duration}h</span>
          </div>
          <div className="flex items-center space-x-1">
            <DollarSign className="w-3 h-3 text-gray-400" />
            <span className="text-gray-300 capitalize">{activity.cost}</span>
          </div>
        </div>
        
        {activity.isOutdoor && (
          <span className="bg-green-600 bg-opacity-30 text-green-300 px-2 py-1 rounded text-xs">
            Outdoor
          </span>
        )}
      </div>
    </motion.div>
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-gray-900 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <Sparkles className="w-6 h-6 text-blue-400" />
            <div>
              <h2 className="text-xl font-bold text-white">Smart Recommendations</h2>
              <p className="text-sm text-gray-400">AI-powered activity suggestions for your area</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <Filter className="w-5 h-5" />
            </button>
            <button
              onClick={handleRefreshRecommendations}
              disabled={isLoading}
              className="p-2 text-gray-400 hover:text-white transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <RefreshCw className="w-8 h-8 text-blue-400 animate-spin mx-auto mb-4" />
                <p className="text-gray-300">Loading smart recommendations...</p>
              </div>
            </div>
          ) : recommendations ? (
            <>
              {renderWeatherInfo()}
              {renderInsights()}
              
              {/* Tabs */}
              <div className="flex space-x-4 mb-6">
                {[
                  { id: 'mixed', label: 'Best Match', count: recommendations.recommendations.mixed.length },
                  { id: 'places', label: 'Nearby Places', count: recommendations.recommendations.nearbyPlaces.length },
                  { id: 'events', label: 'Local Events', count: recommendations.recommendations.localEvents.length },
                  { id: 'weather', label: 'Weather-Based', count: recommendations.recommendations.weatherBased.length }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                ))}
              </div>

              {/* Activities Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <AnimatePresence>
                  {getTabData().map(activity => renderActivityCard(activity))}
                </AnimatePresence>
              </div>

              {getTabData().length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-400">No activities found for this category.</p>
                  <p className="text-sm text-gray-500 mt-1">Try adjusting your filters or selecting a different tab.</p>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-300 mb-2">Failed to load recommendations</p>
              <button
                onClick={loadRecommendations}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
