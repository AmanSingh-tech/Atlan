import { useState, useEffect } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { WeekendPlanner } from './components/WeekendPlanner';
import { AuthModal } from './components/AuthModal';

interface User {
  id: string;
  email: string;
  name: string;
}

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    // Check for existing authentication
    const currentUser = localStorage.getItem('weekend_planner_current_user');
    if (currentUser) {
      setUser(JSON.parse(currentUser));
    }

    // Initialize demo user if none exists
    const users = JSON.parse(localStorage.getItem('weekend_planner_users') || '[]');
    if (users.length === 0) {
      const demoUser = {
        id: 'demo-user',
        email: 'demo@example.com',
        name: 'Demo User',
        password: 'demo123',
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem('weekend_planner_users', JSON.stringify([demoUser]));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('weekend_planner_current_user');
    setUser(null);
  };

  const handleAuthenticated = (authenticatedUser: User) => {
    setUser(authenticatedUser);
    setShowAuthModal(false);
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="min-h-screen bg-dark-950">
        <AnimatePresence>
          {user ? (
            <motion.div
              key="main-app"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="min-h-screen"
            >
              <WeekendPlanner user={user} onLogout={handleLogout} />
            </motion.div>
          ) : (
            <motion.div
              key="landing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="min-h-screen bg-dark-950 flex items-center justify-center relative overflow-hidden"
            >
              {/* Background Pattern */}
              <div className="absolute inset-0 bg-gradient-to-br from-dark-900 via-dark-950 to-black" />
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-accent-500/10 via-transparent to-transparent" />
              
              {/* Floating decoration elements */}
              <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-accent-400/10 to-accent-600/10 rounded-full blur-xl animate-bounce-subtle"></div>
              <div className="absolute top-40 right-20 w-24 h-24 bg-gradient-to-r from-primary-400/10 to-primary-600/10 rounded-full blur-xl animate-bounce-subtle" style={{animationDelay: '2s'}}></div>
              <div className="absolute bottom-20 left-1/3 w-40 h-40 bg-gradient-to-r from-secondary-400/10 to-secondary-600/10 rounded-full blur-xl animate-bounce-subtle" style={{animationDelay: '4s'}}></div>
              
              {/* Content */}
              <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
                <motion.div
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="mb-8"
                >
                  <h1 className="text-6xl md:text-8xl font-bold text-white mb-6 text-shadow">
                    Weekend
                    <span className="bg-gradient-to-r from-accent-400 to-accent-600 bg-clip-text text-transparent">
                      ly
                    </span>
                  </h1>
                  <p className="text-xl md:text-2xl text-dark-300 max-w-2xl mx-auto leading-relaxed">
                    Plan perfect weekends with AI-powered recommendations, smart scheduling, and beautiful visual organization.
                  </p>
                </motion.div>

                <motion.div
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="space-y-4"
                >
                  <button
                    onClick={() => setShowAuthModal(true)}
                    className="professional-btn professional-btn-primary text-lg px-8 py-4 rounded-xl"
                  >
                    Start Planning Your Weekend
                  </button>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 max-w-3xl mx-auto">
                    {[
                      {
                        icon: '🎯',
                        title: 'Smart Planning',
                        description: 'AI-powered activity recommendations based on your preferences'
                      },
                      {
                        icon: '🎨',
                        title: 'Visual Organization',
                        description: 'Drag-and-drop timeline with beautiful visual scheduling'
                      },
                      {
                        icon: '📊',
                        title: 'Track & Improve',
                        description: 'Analytics and insights to make every weekend better'
                      }
                    ].map((feature, index) => (
                      <motion.div
                        key={feature.title}
                        initial={{ y: 30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.6 + index * 0.1 }}
                        className="professional-card p-6 text-center"
                      >
                        <div className="text-4xl mb-4">{feature.icon}</div>
                        <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                        <p className="text-dark-400 text-sm">{feature.description}</p>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          onAuthenticated={handleAuthenticated}
        />

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#262626',
              color: 'white',
              border: '1px solid #434343',
            },
            success: {
              iconTheme: {
                primary: '#22c55e',
                secondary: 'white',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: 'white',
              },
            },
          }}
        />
      </div>
    </DndProvider>
  );
}

export default App;
