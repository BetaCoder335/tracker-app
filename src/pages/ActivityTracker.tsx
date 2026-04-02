import React, { useState } from 'react';
import { format, subDays, parseISO } from 'date-fns';
import { useAppStore } from '../store/useAppStore';

const STEP_GOAL_MIN = 12000;
const STEP_GOAL_MAX = 15000;

const ActivityTracker: React.FC = () => {
  const { getTodayLog, updateSteps, logs } = useAppStore();
  const todayLog = getTodayLog();
  const today = format(new Date(), 'yyyy-MM-dd');
  const [stepInput, setStepInput] = useState(todayLog.steps.toString());

  const handleUpdateSteps = () => {
    const steps = parseInt(stepInput);
    if (!isNaN(steps) && steps >= 0) {
      updateSteps(today, steps);
    }
  };

  const stepsPercent = Math.min((todayLog.steps / STEP_GOAL_MAX) * 100, 100);
  const stepsCalBurned = Math.round(todayLog.steps * 0.04);

  // Last 7 days step data
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = format(subDays(new Date(), 6 - i), 'yyyy-MM-dd');
    return d;
  });

  const stepHistory = last7.map((d) => ({
    date: d,
    label: format(parseISO(d), 'EEE'),
    steps: logs[d]?.steps || 0,
    isToday: d === today,
  }));

  const nonZeroDays = stepHistory.filter((d) => d.steps > 0);
  const weekAvg = nonZeroDays.length > 0
    ? Math.round(nonZeroDays.reduce((sum, d) => sum + d.steps, 0) / nonZeroDays.length)
    : 0;

  const statusText = () => {
    if (todayLog.steps >= STEP_GOAL_MAX) return { text: '🏆 Goal smashed!', color: 'text-green-400' };
    if (todayLog.steps >= STEP_GOAL_MIN) return { text: '✅ Minimum goal hit!', color: 'text-blue-400' };
    if (todayLog.steps >= 8000) return { text: '👍 Getting there!', color: 'text-yellow-400' };
    return { text: '⚡ Keep moving!', color: 'text-orange-400' };
  };
  const status = statusText();
  const maxSteps = Math.max(...stepHistory.map((s) => s.steps), STEP_GOAL_MAX);

  return (
    <div className="space-y-5 pb-8 slide-in">
      {/* Header */}
      <div className="glass rounded-2xl p-5 border border-white/5">
        <h2 className="text-xl font-bold text-white mb-1">🚶 Activity Tracker</h2>
        <p className="text-slate-400 text-sm">Daily step goal: 12,000 – 15,000 steps</p>
      </div>

      {/* Steps Hero */}
      <div className="glass-warm rounded-2xl p-6 border border-orange-500/15">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-slate-400 text-sm mb-1">Today's Steps</p>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-black text-white">{todayLog.steps.toLocaleString()}</span>
              <span className="text-slate-400 text-lg">/ {STEP_GOAL_MAX.toLocaleString()}</span>
            </div>
            <p className={`text-sm font-semibold mt-1 ${status.color}`}>{status.text}</p>
          </div>
          <div className="relative w-28 h-28">
            <svg viewBox="0 0 100 100" className="w-28 h-28 -rotate-90">
              <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
              <circle
                cx="50" cy="50" r="40" fill="none"
                stroke={todayLog.steps >= STEP_GOAL_MIN ? '#22c55e' : '#f97316'}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 40}`}
                strokeDashoffset={`${2 * Math.PI * 40 * (1 - stepsPercent / 100)}`}
                style={{ transition: 'stroke-dashoffset 0.6s ease' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xl font-bold text-white">{stepsPercent.toFixed(0)}%</span>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="space-y-2">
          <div className="relative">
            <div className="progress-bar-track h-3">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  todayLog.steps >= STEP_GOAL_MAX
                    ? 'bg-gradient-to-r from-green-400 to-emerald-500'
                    : todayLog.steps >= STEP_GOAL_MIN
                    ? 'bg-gradient-to-r from-blue-400 to-cyan-400'
                    : 'bg-gradient-to-r from-orange-400 to-red-500'
                }`}
                style={{ width: `${stepsPercent}%` }}
              />
            </div>
            {/* Min marker */}
            <div
              className="absolute top-0 h-3 w-0.5 bg-yellow-400/60"
              style={{ left: `${(STEP_GOAL_MIN / STEP_GOAL_MAX) * 100}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-slate-500">
            <span>0</span>
            <span className="text-yellow-400">12k min</span>
            <span>15k goal</span>
          </div>
        </div>

        {/* Step stats */}
        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="bg-white/5 rounded-xl p-3 text-center">
            <p className="text-lg font-bold text-orange-400">{stepsCalBurned}</p>
            <p className="text-xs text-slate-400">kcal burned</p>
          </div>
          <div className="bg-white/5 rounded-xl p-3 text-center">
            <p className="text-lg font-bold text-blue-400">{(todayLog.steps * 0.0008).toFixed(1)}</p>
            <p className="text-xs text-slate-400">km walked</p>
          </div>
          <div className="bg-white/5 rounded-xl p-3 text-center">
            <p className="text-lg font-bold text-green-400">{Math.max(0, STEP_GOAL_MIN - todayLog.steps).toLocaleString()}</p>
            <p className="text-xs text-slate-400">steps left</p>
          </div>
        </div>
      </div>

      {/* Step Logger */}
      <div className="glass rounded-2xl p-5 border border-white/5">
        <p className="font-semibold text-white mb-3">📱 Log Steps</p>
        <div className="flex gap-3">
          <input
            type="number"
            value={stepInput}
            onChange={(e) => setStepInput(e.target.value)}
            placeholder="Enter step count"
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-orange-500/50 placeholder-slate-600"
          />
          <button
            onClick={handleUpdateSteps}
            className="px-6 py-3 rounded-xl btn-primary text-sm font-semibold"
          >
            Update
          </button>
        </div>

        {/* Quick add */}
        <div className="mt-3">
          <p className="text-xs text-slate-500 mb-2">Quick add:</p>
          <div className="flex gap-2 flex-wrap">
            {[1000, 2000, 3000, 5000].map((n) => (
              <button
                key={n}
                onClick={() => {
                  const newSteps = todayLog.steps + n;
                  setStepInput(newSteps.toString());
                  updateSteps(today, newSteps);
                }}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 text-xs transition-all"
              >
                +{n.toLocaleString()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 7-Day Bar Chart */}
      <div className="glass rounded-2xl p-5 border border-white/5">
        <div className="flex items-center justify-between mb-4">
          <p className="font-semibold text-white">📊 7-Day Step History</p>
          {weekAvg > 0 && (
            <span className="text-xs text-slate-400">Avg: {weekAvg.toLocaleString()}</span>
          )}
        </div>
        <div className="flex items-end gap-2 h-32">
          {stepHistory.map((day) => {
            const pct = maxSteps > 0 ? (day.steps / maxSteps) * 100 : 0;
            const hitMin = day.steps >= STEP_GOAL_MIN;
            const hitMax = day.steps >= STEP_GOAL_MAX;
            return (
              <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full flex flex-col justify-end" style={{ height: '96px' }}>
                  <div
                    className={`w-full rounded-t-md transition-all duration-500 ${
                      hitMax ? 'bg-gradient-to-t from-green-500 to-emerald-400' :
                      hitMin ? 'bg-gradient-to-t from-blue-500 to-cyan-400' :
                      day.isToday ? 'bg-gradient-to-t from-orange-500 to-amber-400' :
                      'bg-white/10'
                    }`}
                    style={{ height: `${pct}%`, minHeight: day.steps > 0 ? '4px' : '0' }}
                  />
                </div>
                <span className={`text-xs font-medium ${day.isToday ? 'text-orange-400' : 'text-slate-500'}`}>
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex items-center gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-500 inline-block"></span> Goal hit</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-500 inline-block"></span> Min hit</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-orange-500 inline-block"></span> Today</span>
        </div>
      </div>

      {/* Activity Tips */}
      <div className="glass rounded-2xl p-5 border border-white/5">
        <p className="font-semibold text-white mb-3">💡 Fat-Burning Activity Tips</p>
        <div className="space-y-2.5">
          {[
            { icon: '🌅', tip: 'Morning walk (fasted) burns extra fat — even 20 min helps' },
            { icon: '🚶', tip: 'Take stairs, park far, walk after meals' },
            { icon: '📱', tip: 'Use a step counter app or fitness band' },
            { icon: '🎯', tip: 'Zone 2 cardio (can talk while walking) = optimal fat burn' },
            { icon: '⏰', tip: 'Try 10 min walks after each meal — boosts metabolism' },
          ].map((t, i) => (
            <div key={i} className="flex items-start gap-3">
              <span className="text-lg shrink-0">{t.icon}</span>
              <p className="text-sm text-slate-400">{t.tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ActivityTracker;
