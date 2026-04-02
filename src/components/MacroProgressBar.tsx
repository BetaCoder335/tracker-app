import React from 'react';

interface MacroProgressBarProps {
  label: string;
  current: number;
  max: number;
  unit?: string;
  color: string;
  bgColor: string;
  warn?: boolean;
  icon?: string;
}

const MacroProgressBar: React.FC<MacroProgressBarProps> = ({
  label,
  current,
  max,
  unit = 'g',
  color,
  bgColor,
  warn = false,
  icon,
}) => {
  const percentage = Math.min((current / max) * 100, 100);
  const isOver = current > max;

  return (
    <div className={`rounded-xl p-4 ${bgColor} border ${isOver ? 'border-red-500/40' : 'border-white/5'} transition-all duration-300`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {icon && <span className="text-lg">{icon}</span>}
          <span className="text-sm font-medium text-slate-400">{label}</span>
        </div>
        <div className="flex items-center gap-1">
          <span className={`text-lg font-bold ${isOver ? 'text-red-400' : 'text-white'}`}>
            {current.toFixed(0)}
          </span>
          <span className="text-slate-500 text-sm">/ {max}{unit}</span>
        </div>
      </div>
      <div className="progress-bar-track h-2.5">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${color} ${isOver ? 'animate-pulse' : ''}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {warn && isOver && (
        <p className="text-red-400 text-xs mt-1.5 font-medium">⚠ Limit exceeded!</p>
      )}
      {!isOver && (
        <p className="text-slate-500 text-xs mt-1.5">
          {(max - current).toFixed(0)}{unit} remaining
        </p>
      )}
    </div>
  );
};

export default MacroProgressBar;
