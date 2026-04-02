import React, { useState } from 'react';
import { format, parseISO, subDays } from 'date-fns';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Scale, TrendingDown, Calendar, Zap } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const ProgressTracker: React.FC = () => {
  const { weightLogs, logWeight, startWeight, goalWeight, startDate, logs } = useAppStore();
  const [inputWeight, setInputWeight] = useState('');
  const today = format(new Date(), 'yyyy-MM-dd');
  const todayLogged = weightLogs.find((w) => w.date === today);

  const handleLogWeight = () => {
    const w = parseFloat(inputWeight);
    if (!w || w < 40 || w > 300) return;
    logWeight(today, w);
    setInputWeight('');
  };

  const currentWeight = weightLogs.length > 0 ? weightLogs[weightLogs.length - 1].weight : startWeight;
  const totalLost = startWeight - currentWeight;
  const toGoal = currentWeight - goalWeight;
  const progressPct = Math.min(((startWeight - currentWeight) / (startWeight - goalWeight)) * 100, 100);

  // Projected end weight (linear interpolation)
  const daysSinceStart = Math.max(1, Math.ceil((new Date().getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)));
  const ratePerDay = totalLost / daysSinceStart;
  const daysTotal = 28;
  const daysLeft = Math.max(0, daysTotal - daysSinceStart);
  const projectedFinalWeight = Math.max(goalWeight, currentWeight - ratePerDay * daysLeft);

  // Fat loss rate estimate (3500 kcal deficit ≈ 0.45 kg fat)
  const weeklyLoss = ratePerDay * 7;

  // Chart data — last 14 days
  const last14 = Array.from({ length: 14 }, (_, i) => {
    const d = format(subDays(new Date(), 13 - i), 'yyyy-MM-dd');
    return d;
  });

  const chartLabels = last14.map((d) => format(parseISO(d), 'MMM d'));
  const chartWeights = last14.map((d) => {
    const log = weightLogs.find((w) => w.date === d);
    return log ? log.weight : null;
  });

  const chartData = {
    labels: chartLabels,
    datasets: [
      {
        label: 'Weight (kg)',
        data: chartWeights,
        fill: true,
        backgroundColor: 'rgba(249, 115, 22, 0.08)',
        borderColor: '#f97316',
        borderWidth: 2.5,
        pointBackgroundColor: '#f97316',
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.4,
        spanGaps: true,
      },
      {
        label: 'Goal',
        data: last14.map(() => goalWeight),
        fill: false,
        borderColor: 'rgba(34, 197, 94, 0.4)',
        borderWidth: 1.5,
        borderDash: [5, 5],
        pointRadius: 0,
        tension: 0,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#1a1a2e',
        titleColor: '#e2e8f0',
        bodyColor: '#94a3b8',
        borderColor: 'rgba(249, 115, 22, 0.3)',
        borderWidth: 1,
        padding: 10,
        callbacks: {
          label: (context: { parsed: { y: number | null } }) => {
            if (context.parsed.y === null) return 'No data';
            return `${context.parsed.y} kg`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: { color: '#64748b', font: { size: 11 } },
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: { color: '#64748b', font: { size: 11 } },
        min: Math.max(0, goalWeight - 3),
        max: startWeight + 1,
      },
    },
  };

  // Weekly calorie adherence chart
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = format(subDays(new Date(), 6 - i), 'yyyy-MM-dd');
    return d;
  });

  const calorieData = {
    labels: last7.map((d) => format(parseISO(d), 'EEE')),
    datasets: [
      {
        label: 'Calories',
        data: last7.map((d) => {
          const log = logs[d];
          if (!log) return 0;
          return log.meals.reduce((sum, m) => sum + m.calories, 0);
        }),
        fill: true,
        backgroundColor: 'rgba(59, 130, 246, 0.08)',
        borderColor: '#3b82f6',
        borderWidth: 2,
        pointBackgroundColor: '#3b82f6',
        pointRadius: 4,
        tension: 0.4,
      },
      {
        label: 'Target',
        data: last7.map(() => 1100),
        fill: false,
        borderColor: 'rgba(239, 68, 68, 0.4)',
        borderWidth: 1.5,
        borderDash: [5, 5],
        pointRadius: 0,
      },
    ],
  };

  const calorieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1a1a2e',
        titleColor: '#e2e8f0',
        bodyColor: '#94a3b8',
        borderColor: 'rgba(59, 130, 246, 0.3)',
        borderWidth: 1,
        padding: 10,
      },
    },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b', font: { size: 11 } } },
      y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b', font: { size: 11 } }, min: 0, max: 1400 },
    },
  };

  return (
    <div className="space-y-5 pb-8 slide-in">
      {/* Header */}
      <div className="glass rounded-2xl p-5 border border-white/5">
        <h2 className="text-xl font-bold text-white mb-1">📈 Progress Tracker</h2>
        <p className="text-slate-400 text-sm">
          {format(new Date(), 'MMM d')} · Day {daysSinceStart} of 28
        </p>
      </div>

      {/* Key Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="glass rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-2 mb-1">
            <Scale size={15} className="text-orange-400" />
            <span className="text-xs text-slate-400">Current Weight</span>
          </div>
          <p className="text-2xl font-bold text-white">{currentWeight} <span className="text-base font-normal text-slate-400">kg</span></p>
          {totalLost > 0 && <p className="text-green-400 text-xs mt-0.5">▼ {totalLost.toFixed(1)} kg lost</p>}
        </div>
        <div className="glass rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-2 mb-1">
            <TrendingDown size={15} className="text-green-400" />
            <span className="text-xs text-slate-400">To Goal</span>
          </div>
          <p className="text-2xl font-bold text-white">{toGoal.toFixed(1)} <span className="text-base font-normal text-slate-400">kg</span></p>
          <p className="text-slate-500 text-xs mt-0.5">Target: {goalWeight} kg</p>
        </div>
        <div className="glass rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-2 mb-1">
            <Zap size={15} className="text-yellow-400" />
            <span className="text-xs text-slate-400">Weekly Rate</span>
          </div>
          <p className="text-2xl font-bold text-white">{weeklyLoss > 0 ? weeklyLoss.toFixed(2) : '—'} <span className="text-base font-normal text-slate-400">kg/wk</span></p>
          <p className="text-slate-500 text-xs mt-0.5">
            {weeklyLoss > 0 ? (weeklyLoss >= 1 ? '🔥 Aggressive' : '📉 Moderate') : 'No data yet'}
          </p>
        </div>
        <div className="glass rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-2 mb-1">
            <Calendar size={15} className="text-blue-400" />
            <span className="text-xs text-slate-400">Projected End</span>
          </div>
          <p className="text-2xl font-bold text-white">{projectedFinalWeight.toFixed(1)} <span className="text-base font-normal text-slate-400">kg</span></p>
          <p className="text-slate-500 text-xs mt-0.5">{daysLeft}d remaining</p>
        </div>
      </div>

      {/* Overall Progress */}
      <div className="glass rounded-2xl p-5 border border-white/5">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-slate-400 font-medium">4-Week Goal Progress</span>
          <span className="text-orange-400 font-bold">{progressPct.toFixed(0)}%</span>
        </div>
        <div className="progress-bar-track h-4 rounded-full">
          <div
            className="h-full rounded-full bg-gradient-to-r from-orange-500 to-red-500 transition-all duration-700"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-slate-500 mt-2">
          <span>{startWeight} kg</span>
          <span>{goalWeight} kg</span>
        </div>
      </div>

      {/* Log Weight */}
      <div className="glass rounded-2xl p-5 border border-white/5">
        <p className="font-semibold text-white mb-3">⚖️ Log Today's Weight</p>
        {todayLogged && (
          <div className="mb-3 px-3 py-2 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-sm">
            ✓ Today: {todayLogged.weight} kg logged
          </div>
        )}
        <div className="flex gap-3">
          <input
            type="number"
            placeholder="e.g. 127.5"
            value={inputWeight}
            onChange={(e) => setInputWeight(e.target.value)}
            step="0.1"
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-orange-500/50 placeholder-slate-600"
          />
          <span className="flex items-center text-slate-400 text-sm">kg</span>
          <button
            onClick={handleLogWeight}
            disabled={!inputWeight}
            className="px-6 py-3 rounded-xl btn-primary text-sm font-semibold disabled:opacity-40"
          >
            Log
          </button>
        </div>
        <p className="text-slate-500 text-xs mt-2">📌 Weigh in every morning, fasted, same time</p>
      </div>

      {/* Weight Chart */}
      <div className="glass rounded-2xl p-5 border border-white/5">
        <div className="flex items-center justify-between mb-4">
          <p className="font-semibold text-white">📉 Weight Trend (14 days)</p>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-orange-500 inline-block"></span> Weight</span>
            <span className="flex items-center gap-1.5 text-green-400"><span className="w-3 h-0.5 bg-green-500/40 inline-block border-dashed border-t border-green-400"></span> Goal</span>
          </div>
        </div>
        <div className="h-48">
          <Line data={chartData} options={chartOptions as any} />
        </div>
      </div>

      {/* Calorie Adherence Chart */}
      <div className="glass rounded-2xl p-5 border border-white/5">
        <div className="flex items-center justify-between mb-4">
          <p className="font-semibold text-white">🔥 Calorie Adherence (7 days)</p>
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-blue-500 inline-block"></span> Intake</span>
            <span className="flex items-center gap-1.5 text-red-400"><span className="w-3 h-0.5 bg-red-400/40 inline-block"></span> 1100 limit</span>
          </div>
        </div>
        <div className="h-40">
          <Line data={calorieData} options={calorieOptions as any} />
        </div>
      </div>

      {/* Recent Weight Logs */}
      <div className="glass rounded-2xl p-5 border border-white/5">
        <p className="font-semibold text-white mb-3">📋 Weight Log History</p>
        {weightLogs.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-4">No weight logs yet. Start logging daily!</p>
        ) : (
          <div className="space-y-2">
            {[...weightLogs].reverse().slice(0, 10).map((log) => {
              const idx = weightLogs.findIndex((w) => w.date === log.date);
              const prevLog = idx > 0 ? weightLogs[idx - 1] : null;
              const change = prevLog ? log.weight - prevLog.weight : null;
              return (
                <div key={log.date} className="flex items-center justify-between py-2 border-b border-white/3 last:border-0">
                  <span className="text-slate-400 text-sm">{format(parseISO(log.date), 'EEE, MMM d')}</span>
                  <div className="flex items-center gap-3">
                    {change !== null && (
                      <span className={`text-xs font-medium ${change < 0 ? 'text-green-400' : change > 0 ? 'text-red-400' : 'text-slate-500'}`}>
                        {change < 0 ? '▼' : change > 0 ? '▲' : '→'} {Math.abs(change).toFixed(1)} kg
                      </span>
                    )}
                    <span className="text-white font-bold">{log.weight} kg</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProgressTracker;
