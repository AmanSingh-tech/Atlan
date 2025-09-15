import { Activity } from '../types';

export const activities: Activity[] = [
  // Food Activities
  {
    id: 'brunch-1',
    name: 'Weekend Brunch',
    description: 'Enjoy a leisurely brunch at a cozy cafe',
    category: 'food',
    duration: 2,
    icon: '🥐',
    mood: 'relaxed',
    isOutdoor: false,
    cost: 'medium',
    energyLevel: 'low',
    rating: 4.5,
    tags: ['social', 'coffee', 'breakfast']
  },
  {
    id: 'cooking-1',
    name: 'Home Cooking',
    description: 'Try a new recipe and cook something special',
    category: 'food',
    duration: 3,
    icon: '👨‍🍳',
    mood: 'focused',
    isOutdoor: false,
    cost: 'low',
    energyLevel: 'moderate',
    rating: 4.2,
    tags: ['creative', 'home', 'skill']
  },
  {
    id: 'picnic-1',
    name: 'Outdoor Picnic',
    description: 'Pack a basket and enjoy food in nature',
    category: 'food',
    duration: 4,
    icon: '🧺',
    mood: 'peaceful',
    isOutdoor: true,
    cost: 'low',
    energyLevel: 'low',
    rating: 4.7,
    tags: ['nature', 'family', 'outdoor']
  },

  // Outdoor Activities
  {
    id: 'hiking-1',
    name: 'Nature Hiking',
    description: 'Explore scenic trails and enjoy fresh air',
    category: 'outdoor',
    duration: 4,
    icon: '🥾',
    mood: 'energetic',
    isOutdoor: true,
    cost: 'free',
    energyLevel: 'high',
    rating: 4.8,
    tags: ['exercise', 'nature', 'adventure']
  },
  {
    id: 'cycling-1',
    name: 'City Cycling',
    description: 'Bike around the city and discover new places',
    category: 'outdoor',
    duration: 3,
    icon: '🚴‍♀️',
    mood: 'adventurous',
    isOutdoor: true,
    cost: 'free'
  },
  {
    id: 'beach-1',
    name: 'Beach Day',
    description: 'Relax by the water and soak up some sun',
    category: 'outdoor',
    duration: 6,
    icon: '🏖️',
    mood: 'relaxed',
    isOutdoor: true,
    cost: 'low'
  },
  {
    id: 'gardening-1',
    name: 'Garden Work',
    description: 'Tend to plants and enjoy outdoor therapy',
    category: 'outdoor',
    duration: 2,
    icon: '🌱',
    mood: 'peaceful',
    isOutdoor: true,
    cost: 'low'
  },

  // Entertainment
  {
    id: 'movie-1',
    name: 'Movie Night',
    description: 'Watch the latest blockbuster or a classic film',
    category: 'entertainment',
    duration: 3,
    icon: '🎬',
    mood: 'relaxed',
    isOutdoor: false,
    cost: 'medium'
  },
  {
    id: 'gaming-1',
    name: 'Video Gaming',
    description: 'Play your favorite games solo or with friends',
    category: 'entertainment',
    duration: 4,
    icon: '🎮',
    mood: 'focused',
    isOutdoor: false,
    cost: 'free'
  },
  {
    id: 'concert-1',
    name: 'Live Concert',
    description: 'Experience live music and great vibes',
    category: 'entertainment',
    duration: 4,
    icon: '🎵',
    mood: 'energetic',
    isOutdoor: false,
    cost: 'high'
  },
  {
    id: 'museum-1',
    name: 'Museum Visit',
    description: 'Explore art, history, or science exhibitions',
    category: 'entertainment',
    duration: 3,
    icon: '🏛️',
    mood: 'focused',
    isOutdoor: false,
    cost: 'medium'
  },

  // Wellness
  {
    id: 'yoga-1',
    name: 'Yoga Session',
    description: 'Stretch and find inner peace through yoga',
    category: 'wellness',
    duration: 1.5,
    icon: '🧘‍♀️',
    mood: 'peaceful',
    isOutdoor: false,
    cost: 'low'
  },
  {
    id: 'spa-1',
    name: 'Spa Day',
    description: 'Pamper yourself with relaxing treatments',
    category: 'wellness',
    duration: 4,
    icon: '💆‍♀️',
    mood: 'relaxed',
    isOutdoor: false,
    cost: 'high'
  },
  {
    id: 'meditation-1',
    name: 'Meditation',
    description: 'Practice mindfulness and mental clarity',
    category: 'wellness',
    duration: 1,
    icon: '🕯️',
    mood: 'peaceful',
    isOutdoor: false,
    cost: 'free'
  },
  {
    id: 'workout-1',
    name: 'Gym Workout',
    description: 'Stay fit with a good exercise session',
    category: 'wellness',
    duration: 2,
    icon: '💪',
    mood: 'energetic',
    isOutdoor: false,
    cost: 'low'
  },

  // Social
  {
    id: 'friends-1',
    name: 'Friends Hangout',
    description: 'Spend quality time with your favorite people',
    category: 'social',
    duration: 4,
    icon: '👥',
    mood: 'social',
    isOutdoor: false,
    cost: 'medium'
  },
  {
    id: 'party-1',
    name: 'House Party',
    description: 'Host or attend a fun gathering',
    category: 'social',
    duration: 6,
    icon: '🎉',
    mood: 'energetic',
    isOutdoor: false,
    cost: 'medium'
  },
  {
    id: 'date-1',
    name: 'Romantic Date',
    description: 'Enjoy intimate time with your partner',
    category: 'social',
    duration: 4,
    icon: '💕',
    mood: 'happy',
    isOutdoor: false,
    cost: 'medium'
  },
  {
    id: 'boardgames-1',
    name: 'Board Games',
    description: 'Play classic or modern board games with friends',
    category: 'social',
    duration: 3,
    icon: '🎲',
    mood: 'social',
    isOutdoor: false,
    cost: 'free'
  },

  // Creative
  {
    id: 'painting-1',
    name: 'Art & Painting',
    description: 'Express creativity through visual arts',
    category: 'creative',
    duration: 3,
    icon: '🎨',
    mood: 'focused',
    isOutdoor: false,
    cost: 'low'
  },
  {
    id: 'music-1',
    name: 'Music Practice',
    description: 'Play an instrument or learn new songs',
    category: 'creative',
    duration: 2,
    icon: '🎸',
    mood: 'focused',
    isOutdoor: false,
    cost: 'free'
  },
  {
    id: 'writing-1',
    name: 'Creative Writing',
    description: 'Write stories, poems, or journal entries',
    category: 'creative',
    duration: 2,
    icon: '✍️',
    mood: 'focused',
    isOutdoor: false,
    cost: 'free'
  },
  {
    id: 'photography-1',
    name: 'Photography Walk',
    description: 'Capture beautiful moments and scenes',
    category: 'creative',
    duration: 3,
    icon: '📸',
    mood: 'adventurous',
    isOutdoor: true,
    cost: 'free'
  },

  // Learning
  {
    id: 'reading-1',
    name: 'Book Reading',
    description: 'Dive into a good book and expand your mind',
    category: 'learning',
    duration: 3,
    icon: '📚',
    mood: 'focused',
    isOutdoor: false,
    cost: 'free'
  },
  {
    id: 'online-course-1',
    name: 'Online Course',
    description: 'Learn a new skill or hobby online',
    category: 'learning',
    duration: 2,
    icon: '💻',
    mood: 'focused',
    isOutdoor: false,
    cost: 'low'
  },
  {
    id: 'podcast-1',
    name: 'Podcast Listening',
    description: 'Listen to interesting podcasts while relaxing',
    category: 'learning',
    duration: 1,
    icon: '🎧',
    mood: 'relaxed',
    isOutdoor: false,
    cost: 'free'
  },
  {
    id: 'workshop-1',
    name: 'Workshop Attendance',
    description: 'Join a hands-on learning experience',
    category: 'learning',
    duration: 4,
    icon: '🔨',
    mood: 'focused',
    isOutdoor: false,
    cost: 'medium'
  },

  // Relaxation
  {
    id: 'nap-1',
    name: 'Power Nap',
    description: 'Rest and recharge with a refreshing nap',
    category: 'relaxation',
    duration: 1,
    icon: '😴',
    mood: 'peaceful',
    isOutdoor: false,
    cost: 'free'
  },
  {
    id: 'bath-1',
    name: 'Relaxing Bath',
    description: 'Unwind with a warm, soothing bath',
    category: 'relaxation',
    duration: 1,
    icon: '🛁',
    mood: 'relaxed',
    isOutdoor: false,
    cost: 'free'
  },
  {
    id: 'tea-1',
    name: 'Tea Time',
    description: 'Enjoy a peaceful moment with herbal tea',
    category: 'relaxation',
    duration: 0.5,
    icon: '🍵',
    mood: 'peaceful',
    isOutdoor: false,
    cost: 'free'
  },
  {
    id: 'stargazing-1',
    name: 'Stargazing',
    description: 'Watch the night sky and contemplate',
    category: 'relaxation',
    duration: 2,
    icon: '⭐',
    mood: 'peaceful',
    isOutdoor: true,
    cost: 'free'
  }
];

export const themes = [
  {
    id: 'lazy',
    name: 'Lazy Weekend',
    description: 'Perfect for rest and relaxation',
    color: '#E8F4FD',
    emoji: '🛋️'
  },
  {
    id: 'adventurous',
    name: 'Adventurous Weekend',
    description: 'For those seeking excitement',
    color: '#FFF2E8',
    emoji: '🏔️'
  },
  {
    id: 'family',
    name: 'Family Weekend',
    description: 'Quality time with loved ones',
    color: '#F0F8E8',
    emoji: '👨‍👩‍👧‍👦'
  },
  {
    id: 'romantic',
    name: 'Romantic Weekend',
    description: 'Special moments for couples',
    color: '#FCE8F3',
    emoji: '💕'
  },
  {
    id: 'productive',
    name: 'Productive Weekend',
    description: 'Get things done and learn new skills',
    color: '#E8F8F0',
    emoji: '💼'
  },
  {
    id: 'social',
    name: 'Social Weekend',
    description: 'Connect with friends and community',
    color: '#F3E8FC',
    emoji: '🎉'
  },
  {
    id: 'wellness',
    name: 'Wellness Weekend',
    description: 'Focus on health and well-being',
    color: '#E8FCF8',
    emoji: '🧘‍♀️'
  }
];
