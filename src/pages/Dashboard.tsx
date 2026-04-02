import React from 'react';
import { format } from 'date-fns';
import { Flame, CheckCircle2, Circle, Clock } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { getDayWorkout } from '../data/workouts';
import MacroProgressBar from '../components/MacroProgressBar';
import AICoach from '../components/AICoach';
import MacroDonut from '../components/MacroDonut';

const Dashboard: React.FC = () => {
  const { getTodayMacros, getTodayLog, weightLogs, streak, startWeight, goalWeight, startDate, setActiveTab } = useAppStore();
  const macros = getTodayMacros();
  const todayLog = getTodayLog();
  const today = new Date();
  const todayWorkout = getDayWorkout(today);

  // Progress calculations
  const totalLost = weightLogs.length > 0
    ? startWeight - weightLogs[weightLogs.length - 1].weight
    : 0;
  const totalToLose = startWeight - goalWeight;
  const progressPct = Math.min((totalLost / totalToLose) * 100, 100);

  // Days
  const start = new Date(startDate);
  const endGoal = new Date(start);
  endGoal.setDate(endGoal.getDate() + 28);
  const daysRemaining = Math.max(0, Math.ceil((endGoal.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));
  const daysSinceStart = Math.max(1, Math.ceil((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
  const currentWeight = weightLogs.length > 0 ? weightLogs[weightLogs.length - 1].weight : startWeight;

  // Checklist
  const checklistItems = [
    { label: 'Calories under 1100 kcal', done: macros.calories > 0 && macros.calories <= 1100, icon: '🔥' },
    { label: 'Protein hit (≥120g)', done: macros.protein >= 120, icon: '💪' },
    { label: 'Carbs in range (≤40g)', done: macros.carbs > 0 && macros.carbs <= 40, icon: '⚡' },
    { label: 'Steps completed (12k+)', done: todayLog.steps >= 12000, icon: '🚶' },
    { label: 'Workout done', done: todayLog.workoutCompleted, icon: '🏋️' },
  ];
  const checklistScore = checklistItems.filter((i) => i.done).length;
  const stepsPercent = Math.min((todayLog.steps / 15000) * 100, 100);

  // IF window
  const nowHour = today.getHours();
  const inFastingWindow = nowHour < 13 || nowHour >= 21;
  const timeToWindow = nowHour < 13 ? `Opens at 1:00 PM` : nowHour >= 21 ? 'Closed for today' : '';

  return (
    <div className="space-y-4 pb-8 slide-in">
      {/* Top Header */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <p className="text-slate-500 text-xs uppercase tracking-wider">{format(today, 'EEEE, MMMM d')}</p>
          <h1 className="text-3xl font-black mt-0.5">
            <span className="gradient-text">LeanCut</span>
          </h1>
          <p className="text-slate-500 text-xs">Day {daysSinceStart} of 28 · {daysRemaining}d remaining</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-1.5 bg-orange-500/10 border border-orange-500/20 rounded-xl px-3 py-1.5">
            <Flame size={14} className="text-orange-400" />
            <span className="text-orange-400 font-bold">{streak}</span>
            <span className="text-slate-500 text-xs">streak</span>
          </div>
          <p className="text-slate-400 text-xs font-semibold">{currentWeight} kg</p>
        </div>
      </div>

      {/* IF Window Status */}
      <div className={`rounded-xl px-4 py-3 border flex items-center gap-3 ${
        inFastingWindow
          ? 'bg-slate-900/60 border-slate-700/40'
          : 'bg-green-500/8 border-green-500/25'
      }`}>
        <Clock size={16} className={inFastingWindow ? 'text-slate-500' : 'text-green-400'} />
        <div>
          <p className={`text-sm font-semibold ${inFastingWindow ? 'text-slate-400' : 'text-green-400'}`}>
            {inFastingWindow ? '⏸ Fasting Window' : '✅ Eating Window Open'}
          </p>
          <p className="text-xs text-slate-500">
            {inFastingWindow ? timeToWindow : 'Eating until 9:00 PM'} · 1 PM – 9 PM protocol
          </p>
        </div>
      </div>

      {/* Macro Donut + Stats */}
      <div className="glass rounded-2xl p-5 border border-white/5 card-glow">
        <p className="text-sm font-semibold text-slate-400 mb-4">📊 Today's Macros</p>
        <div className="flex items-center gap-6">
          <MacroDonut
            protein={macros.protein}
            carbs={macros.carbs}
            fat={macros.fat}
            calories={macros.calories}
          />
          <div className="flex-1 space-y-3">
            {[
              { label: 'Protein', value: macros.protein, target: 130, color: 'bg-blue-500', textColor: 'text-blue-400', unit: 'g', warn: false },
              { label: 'Carbs', value: macros.carbs, target: 40, color: 'bg-yellow-400', textColor: 'text-yellow-400', unit: 'g', warn: true },
              { label: 'Fats', value: macros.fat, target: 35, color: 'bg-purple-500', textColor: 'text-purple-400', unit: 'g', warn: true },
            ].map((m) => {
              const pct = Math.min((m.value / m.target) * 100, 100);
              const isOver = m.value > m.target && m.warn;
              return (
                <div key={m.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500">{m.label}</span>
                    <span className={`font-bold ${isOver ? 'text-red-400' : m.textColor}`}>
                      {m.value.toFixed(0)}{m.unit}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${isOver ? 'bg-red-500' : m.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            <div className="pt-1 border-t border-white/5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Calories</span>
                <span className={`font-bold ${macros.calories > 1100 ? 'text-red-400' : 'text-orange-400'}`}>
                  {macros.calories.toFixed(0)} / 1100
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Macro Progress Bars */}
      <div className="glass rounded-2xl p-5 border border-white/5 space-y-3">
        <p className="text-sm font-semibold text-slate-400">🎯 Detailed Tracking</p>
        <MacroProgressBar
          label="Calories"
          current={macros.calories}
          max={1100}
          unit=" kcal"
          color="bg-gradient-to-r from-orange-500 to-red-500"
          bgColor="bg-transparent"
          warn
          icon="🔥"
        />
        <MacroProgressBar
          label="Protein"
          current={macros.protein}
          max={130}
          color="bg-gradient-to-r from-blue-500 to-cyan-400"
          bgColor="bg-transparent"
          icon="💪"
        />
        <MacroProgressBar
          label="Carbs"
          current={macros.carbs}
          max={40}
          color="bg-gradient-to-r from-yellow-400 to-amber-500"
          bgColor="bg-transparent"
          warn
          icon="⚡"
        />
        <MacroProgressBar
          label="Fats"
          current={macros.fat}
          max={35}
          color="bg-gradient-to-r from-purple-500 to-pink-500"
          bgColor="bg-transparent"
          warn
          icon="🧈"
        />
      </div>

      {/* Weight + Steps row */}
      <div className="grid grid-cols-2 gap-3">
        {/* Weight card */}
        <div
          className="glass rounded-2xl p-4 border border-white/5 cursor-pointer hover:border-orange-500/30 transition-all"
          onClick={() => setActiveTab('progress')}
        >
          <p className="text-xs text-slate-500 mb-1">⚖️ Weight</p>
          <p className="text-2xl font-bold text-white">{currentWeight}</p>
          <p className="text-xs text-slate-500">kg</p>
          {totalLost > 0 && (
            <p className="text-green-400 text-xs mt-2 font-medium">▼ {totalLost.toFixed(1)} kg lost</p>
          )}
          <div className="mt-2 progress-bar-track h-1.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-orange-500 to-red-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="text-slate-600 text-xs mt-1">{progressPct.toFixed(0)}% to goal</p>
        </div>

        {/* Steps card */}
        <div
          className="glass rounded-2xl p-4 border border-white/5 cursor-pointer hover:border-blue-500/30 transition-all"
          onClick={() => setActiveTab('activity')}
        >
          <p className="text-xs text-slate-500 mb-1">🚶 Steps</p>
          <p className="text-2xl font-bold text-white">{todayLog.steps.toLocaleString()}</p>
          <p className="text-xs text-slate-500">/ 15k goal</p>
          <div className="mt-2 progress-bar-track h-1.5">
            <div
              className={`h-full rounded-full transition-all ${
                todayLog.steps >= 12000 ? 'bg-gradient-to-r from-green-400 to-emerald-500' : 'bg-gradient-to-r from-blue-400 to-cyan-400'
              }`}
              style={{ width: `${stepsPercent}%` }}
            />
          </div>
          <p className={`text-xs mt-1 ${todayLog.steps >= 12000 ? 'text-green-400' : 'text-slate-600'}`}>
            {todayLog.steps >= 12000 ? '✓ Min goal hit!' : `${(12000 - todayLog.steps).toLocaleString()} to min`}
          </p>
        </div>
      </div>

      {/* Today's Workout */}
      <div
        className="glass rounded-2xl p-5 border border-white/5 cursor-pointer hover:border-orange-500/30 transition-all"
        onClick={() => setActiveTab('workout')}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
              todayWorkout.type === 'rest' ? 'bg-slate-800' :
              todayWorkout.type === 'light' ? 'bg-blue-500/20' : 'bg-orange-500/20'
            }`}>
              {todayWorkout.type === 'rest' ? '😴' : todayWorkout.type === 'light' ? '🚶' : '🏋️'}
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider">Today's Session</p>
              <p className="font-bold text-white">{todayWorkout.label}</p>
              {todayWorkout.exercises.length > 0 && (
                <p className="text-xs text-slate-500">{todayWorkout.exercises.length} exercises</p>
              )}
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            {todayWorkout.type !== 'rest' && (
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                todayLog.workoutCompleted ? 'bg-green-500/20 text-green-400' : 'bg-orange-500/20 text-orange-400'
              }`}>
                {todayLog.workoutCompleted ? '✓ Done' : '⚡ Due'}
              </span>
            )}
            <span className="text-slate-600 text-xs">→ View</span>
          </div>
        </div>
      </div>

      {/* Daily Checklist */}
      <div className="glass rounded-2xl p-5 border border-white/5">
        <div className="flex items-center justify-between mb-4">
          <p className="font-semibold text-white">☑️ Daily Checklist</p>
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {checklistItems.map((_, i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full ${i < checklistScore ? 'bg-orange-400' : 'bg-white/10'}`}
                />
              ))}
            </div>
            <span className="text-slate-400 text-sm font-bold">{checklistScore}/5</span>
          </div>
        </div>
        <div className="space-y-2.5">
          {checklistItems.map((item, i) => (
            <div key={i} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all ${
              item.done ? 'bg-green-500/5 border border-green-500/15' : 'bg-white/2 border border-white/3'
            }`}>
              {item.done ? (
                <CheckCircle2 size={18} className="text-green-400 shrink-0" />
              ) : (
                <Circle size={18} className="text-slate-700 shrink-0" />
              )}
              <span className="text-sm mr-1">{item.icon}</span>
              <span className={`text-sm flex-1 ${item.done ? 'text-slate-300' : 'text-slate-500'}`}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
        {checklistScore === 5 && (
          <div className="mt-4 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20 p-3 text-center">
            <p className="text-green-400 font-bold">🎉 Perfect Day! All goals crushed!</p>
            <p className="text-green-600 text-xs mt-0.5">You're on track for maximum fat loss</p>
          </div>
        )}
      </div>

      {/* AI Coach */}
      <div className="glass rounded-2xl p-5 border border-orange-500/10 card-glow">
        <AICoach
          calories={macros.calories}
          protein={macros.protein}
          carbs={macros.carbs}
          fat={macros.fat}
          steps={todayLog.steps}
          workoutDone={todayLog.workoutCompleted}
        />
      </div>

      {/* Meal timing guide */}
      <div className="glass rounded-2xl p-5 border border-white/5">
        <p className="font-semibold text-white mb-4">🕐 Meal Timing Protocol</p>
        <div className="space-y-3">
          {[
            { time: '1:00 PM', label: 'Meal 1', desc: 'Break fast — high protein first', icon: '🍽️', active: nowHour >= 13 && nowHour < 17 },
            { time: '5:00 PM', label: 'Pre-Workout', desc: 'Light protein + minimal carbs', icon: '💪', active: nowHour >= 17 && nowHour < 19 },
            { time: '7:15 PM', label: 'Post-Workout', desc: 'Protein shake or soy chunks', icon: '🔥', active: nowHour >= 19 && nowHour < 20 },
            { time: '8:30 PM', label: 'Dinner', desc: 'Final meal before 9 PM', icon: '🌙', active: nowHour >= 20 && nowHour < 21 },
          ].map((m) => (
            <div key={m.time} className={`flex items-center gap-4 rounded-xl px-4 py-3 border transition-all ${
              m.active ? 'bg-orange-500/8 border-orange-500/25' : 'bg-white/2 border-white/3'
            }`}>
              <div className="text-center min-w-[60px]">
                <span className="text-lg">{m.icon}</span>
                <p className={`text-xs font-bold mt-0.5 ${m.active ? 'text-orange-400' : 'text-slate-500'}`}>{m.time}</p>
              </div>
              <div>
                <p className={`text-sm font-semibold ${m.active ? 'text-white' : 'text-slate-400'}`}>{m.label}</p>
                <p className="text-xs text-slate-600">{m.desc}</p>
              </div>
              {m.active && <span className="ml-auto text-xs text-orange-400 font-bold animate-pulse">NOW</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
