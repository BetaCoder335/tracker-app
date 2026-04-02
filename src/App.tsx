import React, { useEffect } from 'react';
import { useAppStore } from './store/useAppStore';
import Dashboard from './pages/Dashboard';
import MealPlanner from './pages/MealPlanner';
import WorkoutPlanner from './pages/WorkoutPlanner';
import ProgressTracker from './pages/ProgressTracker';
import ActivityTracker from './pages/ActivityTracker';
import BottomNav from './components/BottomNav';

const App: React.FC = () => {
  const { activeTab, updateStreak } = useAppStore();

  useEffect(() => {
    updateStreak();
  }, []);

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'meals': return <MealPlanner />;
      case 'workout': return <WorkoutPlanner />;
      case 'progress': return <ProgressTracker />;
      case 'activity': return <ActivityTracker />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0a0a0f 0%, #0f0f1a 50%, #0a0f0a 100%)' }}>
      {/* Ambient glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-5"
          style={{ background: 'radial-gradient(circle, #f97316, transparent)' }}
        />
        <div
          className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full opacity-3"
          style={{ background: 'radial-gradient(circle, #3b82f6, transparent)' }}
        />
      </div>

      {/* Main content */}
      <div className="max-w-lg mx-auto px-4 pt-6 pb-32 relative z-10">
        {renderPage()}
      </div>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
};

export default App;
