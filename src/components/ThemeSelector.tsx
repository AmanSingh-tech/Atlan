import { PlanTheme } from '../types';
import { themes } from '../data/activities';

interface ThemeSelectorProps {
  currentTheme: PlanTheme;
  onThemeChange: (theme: PlanTheme) => void;
}

export const ThemeSelector = ({ currentTheme, onThemeChange }: ThemeSelectorProps) => {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2 flex items-center justify-center gap-2">
          <span className="floating-element">✨</span>
          Choose Your Vibe
        </h3>
        <p className="text-white/70 text-sm">Select a theme that matches your weekend mood</p>
      </div>
      
      <div className="grid grid-cols-1 gap-4">
        {themes.map((theme) => (
          <button
            key={theme.id}
            className={`relative overflow-hidden group transition-all duration-500 p-4 rounded-2xl ${
              currentTheme === theme.id 
                ? 'scale-105 shadow-2xl' 
                : 'hover:scale-102 hover:shadow-xl'
            }`}
            onClick={() => onThemeChange(theme.id as PlanTheme)}
            style={{ 
              background: currentTheme === theme.id 
                ? `linear-gradient(135deg, ${theme.color}60, ${theme.color}40)`
                : `linear-gradient(135deg, ${theme.color}30, ${theme.color}20)`,
              backdropFilter: 'blur(20px)',
              border: `2px solid ${currentTheme === theme.id ? theme.color + '80' : theme.color + '40'}`
            }}
          >
            {/* Animated background effect */}
            <div 
              className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl`}
              style={{ 
                background: `linear-gradient(135deg, ${theme.color}40, ${theme.color}30)`,
                transform: 'scale(1.05)'
              }}
            ></div>

            {/* Content */}
            <div className="relative z-10 flex items-center space-x-4">
              <div className="text-4xl flex-shrink-0 group-hover:scale-110 transition-transform duration-300 floating-element">
                {theme.emoji}
              </div>
              <div className="text-left flex-1 min-w-0">
                <h4 className="font-bold text-white text-lg truncate mb-1">{theme.name}</h4>
                <p className="text-white/80 text-sm leading-relaxed">{theme.description}</p>
              </div>
              {currentTheme === theme.id && (
                <div className="flex-shrink-0">
                  <div className="bg-white/20 backdrop-blur-sm rounded-full p-2">
                    <span className="text-white text-lg">✓</span>
                  </div>
                </div>
              )}
            </div>

            {/* Selection indicator */}
            {currentTheme === theme.id && (
              <div 
                className="absolute inset-0 rounded-2xl opacity-20"
                style={{ 
                  background: `linear-gradient(135deg, ${theme.color}, transparent)`,
                  boxShadow: `0 0 30px ${theme.color}60`
                }}
              ></div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ThemeSelector;
