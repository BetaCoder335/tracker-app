import React from 'react';
import { useAppStore } from '../store/useAppStore';

const tabs = [
  { id: 'dashboard', label: 'Home', icon: '🏠' },
  { id: 'meals', label: 'Meals', icon: '🍽️' },
  { id: 'workout', label: 'Gym', icon: '🏋️' },
  { id: 'progress', label: 'Progress', icon: '📈' },
  { id: 'activity', label: 'Steps', icon: '🚶' },
];

const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab } = useAppStore();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 max-w-lg mx-auto">
      <div
        className="mx-3 mb-3 rounded-2xl border border-white/8 px-2 py-3 flex items-center justify-around"
        style={{
          background: 'rgba(10, 10, 20, 0.95)',
          backdropFilter: 'blur(20px)',
          boxShadow: '0 -4px 30px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04)',
        }}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`nav-item flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all ${
                isActive ? 'text-white' : 'text-slate-600 hover:text-slate-400'
              }`}
            >
              <div
                className={`relative flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-br from-orange-500 to-red-500 shadow-lg shadow-orange-500/30'
                    : 'bg-transparent'
                }`}
              >
                <span className="text-xl leading-none">{tab.icon}</span>
                {isActive && (
                  <span className="absolute -bottom-1 w-1 h-1 rounded-full bg-orange-400"></span>
                )}
              </div>
              <span className={`text-xs font-medium transition-all ${isActive ? 'text-orange-400' : 'text-slate-600'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default BottomNav;
