import { WeekendPlan } from '../types';

interface SavedPlansModalProps {
  isOpen: boolean;
  plans: WeekendPlan[];
  onLoadPlan: (plan: WeekendPlan) => void;
  onClose: () => void;
}

export const SavedPlansModal = ({ isOpen, plans, onLoadPlan, onClose }: SavedPlansModalProps) => {
  if (!isOpen) return null;
  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getThemeEmoji = (theme: string) => {
    const emojis: Record<string, string> = {
      lazy: '🛋️',
      adventurous: '🏔️',
      family: '👨‍👩‍👧‍👦',
      romantic: '💕',
      productive: '💼',
      social: '🎉',
      wellness: '🧘‍♀️'
    };
    return emojis[theme] || '📅';
  };

  const getTotalActivities = (plan: WeekendPlan) => {
    return plan.saturday.length + plan.sunday.length;
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gradient flex items-center gap-3">
            <span className="floating-element">📂</span>
            Saved Weekend Plans
          </h2>
          <button 
            onClick={onClose} 
            className="btn btn-secondary btn-sm interactive-scale"
          >
            <span className="text-lg">✕</span>
          </button>
        </div>

        <div className="min-h-[400px]">
          {plans.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {plans.map((plan, index) => (
                <div 
                  key={plan.id} 
                  className="neon-card p-6 group hover:scale-105 transition-all duration-500"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl floating-element">{getThemeEmoji(plan.theme)}</span>
                      <div>
                        <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                        <span className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                          {plan.theme}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="glass-card p-3 text-center">
                      <div className="text-lg mb-1">📅</div>
                      <div className="text-xs text-white/70">Activities</div>
                      <div className="text-lg font-bold text-white">{getTotalActivities(plan)}</div>
                    </div>
                    <div className="glass-card p-3 text-center">
                      <div className="text-lg mb-1">🕒</div>
                      <div className="text-xs text-white/70">Updated</div>
                      <div className="text-sm font-bold text-white">{formatDate(plan.updatedAt)}</div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="glass-card p-4">
                      <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                        <span>🌅</span>
                        Saturday ({plan.saturday.length})
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {plan.saturday.slice(0, 3).map((item) => (
                          <span 
                            key={item.id} 
                            className="bg-gradient-to-r from-blue-500/80 to-cyan-500/80 text-white px-2 py-1 rounded-lg text-xs font-semibold flex items-center gap-1"
                          >
                            <span>{item.activity.icon}</span>
                            <span>{item.activity.name}</span>
                          </span>
                        ))}
                        {plan.saturday.length > 3 && (
                          <span className="bg-white/20 text-white px-2 py-1 rounded-lg text-xs font-semibold">
                            +{plan.saturday.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="glass-card p-4">
                      <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                        <span>🌇</span>
                        Sunday ({plan.sunday.length})
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {plan.sunday.slice(0, 3).map((item) => (
                          <span 
                            key={item.id} 
                            className="bg-gradient-to-r from-purple-500/80 to-pink-500/80 text-white px-2 py-1 rounded-lg text-xs font-semibold flex items-center gap-1"
                          >
                            <span>{item.activity.icon}</span>
                            <span>{item.activity.name}</span>
                          </span>
                        ))}
                        {plan.sunday.length > 3 && (
                          <span className="bg-white/20 text-white px-2 py-1 rounded-lg text-xs font-semibold">
                            +{plan.sunday.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6">
                    <button 
                      onClick={() => onLoadPlan(plan)}
                      className="btn btn-primary w-full group/btn"
                    >
                      <span className="mr-2 group-hover/btn:scale-110 transition-transform duration-200">📁</span>
                      Load This Plan
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-card p-12 text-center">
              <div className="text-6xl mb-6 floating-element">📭</div>
              <h3 className="text-2xl font-bold text-white mb-4">No saved plans yet</h3>
              <p className="text-white/70 text-lg">Create and save your first weekend plan to see it here!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SavedPlansModal;
