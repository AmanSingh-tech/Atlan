import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Info, 
  X,
  Sparkles
} from 'lucide-react';

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info' | 'celebration';
  title: string;
  message?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface NotificationSystemProps {
  notifications: Notification[];
  onRemove: (id: string) => void;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center';
}

export const NotificationSystem: React.FC<NotificationSystemProps> = ({
  notifications,
  onRemove,
  position = 'top-right'
}) => {
  const positionClasses = {
    'top-right': 'top-6 right-6',
    'top-left': 'top-6 left-6',
    'bottom-right': 'bottom-6 right-6',
    'bottom-left': 'bottom-6 left-6',
    'top-center': 'top-6 left-1/2 transform -translate-x-1/2'
  };

  const getNotificationConfig = (type: Notification['type']) => {
    const configs = {
      success: {
        icon: CheckCircle,
        colors: 'bg-green-500/10 border-green-500/30 text-green-400',
        iconColor: 'text-green-500'
      },
      error: {
        icon: XCircle,
        colors: 'bg-red-500/10 border-red-500/30 text-red-400',
        iconColor: 'text-red-500'
      },
      warning: {
        icon: AlertCircle,
        colors: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400',
        iconColor: 'text-yellow-500'
      },
      info: {
        icon: Info,
        colors: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
        iconColor: 'text-blue-500'
      },
      celebration: {
        icon: Sparkles,
        colors: 'bg-purple-500/10 border-purple-500/30 text-purple-400',
        iconColor: 'text-purple-500'
      }
    };
    return configs[type];
  };

  return (
    <div className={`fixed z-50 ${positionClasses[position]} pointer-events-none`}>
      <AnimatePresence>
        {notifications.map((notification) => (
          <NotificationItem
            key={notification.id}
            notification={notification}
            onRemove={onRemove}
            config={getNotificationConfig(notification.type)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

interface NotificationItemProps {
  notification: Notification;
  onRemove: (id: string) => void;
  config: {
    icon: React.ComponentType<any>;
    colors: string;
    iconColor: string;
  };
}

const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onRemove,
  config
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const { icon: IconComponent, colors, iconColor } = config;

  useEffect(() => {
    if (notification.duration && notification.duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => onRemove(notification.id), 300);
      }, notification.duration);

      return () => clearTimeout(timer);
    }
  }, [notification.id, notification.duration, onRemove]);

  const handleRemove = () => {
    setIsVisible(false);
    setTimeout(() => onRemove(notification.id), 300);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 300, scale: 0.3 }}
      animate={{ 
        opacity: isVisible ? 1 : 0, 
        x: isVisible ? 0 : 300, 
        scale: isVisible ? 1 : 0.3 
      }}
      exit={{ opacity: 0, x: 300, scale: 0.3 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className="mb-4 pointer-events-auto"
    >
      <div className={`
        max-w-sm p-4 rounded-lg border backdrop-blur-sm shadow-lg
        ${colors} relative overflow-hidden group
      `}>
        {/* Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Content */}
        <div className="relative z-10">
          <div className="flex items-start gap-3">
            {/* Icon */}
            <div className="flex-shrink-0 mt-0.5">
              <IconComponent className={`w-5 h-5 ${iconColor}`} />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <h4 className="text-white font-medium text-sm mb-1">
                {notification.title}
              </h4>
              {notification.message && (
                <p className="text-current text-xs opacity-90 line-clamp-2">
                  {notification.message}
                </p>
              )}
              {notification.action && (
                <button
                  onClick={notification.action.onClick}
                  className="mt-2 text-xs font-medium text-white bg-white/10 hover:bg-white/20 px-2 py-1 rounded transition-colors"
                >
                  {notification.action.label}
                </button>
              )}
            </div>

            {/* Close Button */}
            <button
              onClick={handleRemove}
              className="flex-shrink-0 text-current hover:text-white transition-colors opacity-60 hover:opacity-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Celebration Animation */}
        {notification.type === 'celebration' && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.2, 1] }}
            transition={{ duration: 0.6, times: [0, 0.6, 1] }}
            className="absolute top-2 right-2"
          >
            <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

// Custom hooks for easier usage
export const useNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = (notification: Omit<Notification, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications(prev => [...prev, { ...notification, id }]);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  // Convenience methods
  const success = (title: string, message?: string, options?: Partial<Notification>) => {
    addNotification({ 
      type: 'success', 
      title, 
      message, 
      duration: 3000,
      ...options 
    });
  };

  const error = (title: string, message?: string, options?: Partial<Notification>) => {
    addNotification({ 
      type: 'error', 
      title, 
      message, 
      duration: 5000,
      ...options 
    });
  };

  const warning = (title: string, message?: string, options?: Partial<Notification>) => {
    addNotification({ 
      type: 'warning', 
      title, 
      message, 
      duration: 4000,
      ...options 
    });
  };

  const info = (title: string, message?: string, options?: Partial<Notification>) => {
    addNotification({ 
      type: 'info', 
      title, 
      message, 
      duration: 3000,
      ...options 
    });
  };

  const celebration = (title: string, message?: string, options?: Partial<Notification>) => {
    addNotification({ 
      type: 'celebration', 
      title, 
      message, 
      duration: 4000,
      ...options 
    });
  };

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAll,
    success,
    error,
    warning,
    info,
    celebration
  };
};

// Schedule-specific notification helpers
export const scheduleNotifications = {
  activityAdded: (activityName: string, day: string) => ({
    type: 'success' as const,
    title: 'Activity Added',
    message: `${activityName} has been added to your ${day} schedule`,
    duration: 3000
  }),

  activityRemoved: (activityName: string) => ({
    type: 'info' as const,
    title: 'Activity Removed',
    message: `${activityName} has been removed from your schedule`,
    duration: 2000
  }),

  scheduleOptimized: () => ({
    type: 'celebration' as const,
    title: 'Schedule Optimized!',
    message: 'Your schedule has been automatically optimized for the best experience',
    duration: 4000
  }),

  planSaved: (planName: string) => ({
    type: 'success' as const,
    title: 'Plan Saved',
    message: `"${planName}" has been saved successfully`,
    duration: 3000
  }),

  conflictDetected: () => ({
    type: 'warning' as const,
    title: 'Schedule Conflict',
    message: 'Time slot overlap detected. Please adjust your activities.',
    duration: 5000
  })
};

export default NotificationSystem;
