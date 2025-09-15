import { useState } from 'react';

interface HeaderProps {
  planName: string;
  onPlanNameChange: (name: string) => void;
  onSave: () => void;
  onExport: () => void;
  onLoadPlans: () => void;
  onNewPlan: () => void;
}

export const Header = ({
  planName,
  onPlanNameChange,
  onSave,
  onExport,
  onLoadPlans,
  onNewPlan
}: HeaderProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(planName);

  const handleSaveName = () => {
    onPlanNameChange(tempName);
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setTempName(planName);
    setIsEditing(false);
  };

  return (
    <header className="glass-card p-8 fade-in-up shimmer">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-6 lg:space-y-0">
        <div className="flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-8">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <span className="text-5xl floating-element">🎉</span>
              <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-pink-400 opacity-20 blur-xl rounded-full"></div>
            </div>
            <h1 className="text-4xl font-black">
              <span className="text-gradient">Weekendly</span>
            </h1>
          </div>
          
          <div className="min-w-0 flex-1">
            {isEditing ? (
              <div className="flex items-center space-x-3">
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveName();
                    if (e.key === 'Escape') handleCancelEdit();
                  }}
                  autoFocus
                  className="input text-xl font-semibold flex-1"
                  placeholder="Enter plan name..."
                />
                <button onClick={handleSaveName} className="btn btn-success btn-sm interactive-scale">
                  <span className="mr-1">✓</span>
                  Save
                </button>
                <button onClick={handleCancelEdit} className="btn btn-secondary btn-sm interactive-scale">
                  <span className="mr-1">✕</span>
                  Cancel
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3 group">
                <h2 
                  onClick={() => setIsEditing(true)} 
                  className="text-2xl font-bold text-white cursor-pointer hover:text-white/80 transition-all duration-300 p-3 rounded-xl hover:bg-white/10 interactive-scale"
                >
                  {planName}
                </h2>
                <button 
                  onClick={() => setIsEditing(true)} 
                  className="text-white/60 hover:text-white transition-all duration-300 p-2 rounded-lg hover:bg-white/10 interactive-scale opacity-0 group-hover:opacity-100"
                  aria-label="Edit plan name"
                >
                  <span className="text-lg">✏️</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button 
            onClick={onNewPlan} 
            className="btn btn-secondary interactive-scale group"
          >
            <span className="mr-2 group-hover:scale-110 transition-transform duration-200">📄</span>
            New Plan
          </button>
          <button 
            onClick={onLoadPlans} 
            className="btn btn-secondary interactive-scale group"
          >
            <span className="mr-2 group-hover:scale-110 transition-transform duration-200">📂</span>
            Load Plans
          </button>
          <button 
            onClick={onSave} 
            className="btn btn-success interactive-scale group pulse-glow"
          >
            <span className="mr-2 group-hover:scale-110 transition-transform duration-200">💾</span>
            Save
          </button>
          <button 
            onClick={onExport} 
            className="btn btn-primary interactive-scale group"
          >
            <span className="mr-2 group-hover:scale-110 transition-transform duration-200">📤</span>
            Export
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
