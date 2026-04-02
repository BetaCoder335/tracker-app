import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';

const PRESET_TIMES = [30, 45, 60, 90, 120];

const SetTimer: React.FC = () => {
  const [seconds, setSeconds] = useState(60);
  const [remaining, setRemaining] = useState(60);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState(60);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = window.setInterval(() => {
        setRemaining((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            clearInterval(intervalRef.current!);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  const handlePreset = (t: number) => {
    setIsRunning(false);
    setSelectedPreset(t);
    setSeconds(t);
    setRemaining(t);
  };

  const reset = () => {
    setIsRunning(false);
    setRemaining(seconds);
  };

  const toggleTimer = () => {
    if (remaining === 0) {
      setRemaining(seconds);
    }
    setIsRunning((prev) => !prev);
  };

  const progress = ((seconds - remaining) / seconds) * 100;
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const isDone = remaining === 0;

  return (
    <div className="glass rounded-2xl p-5 border border-white/5">
      <p className="text-sm font-semibold text-slate-400 mb-4">⏱ Rest Timer</p>

      {/* Preset buttons */}
      <div className="flex gap-2 flex-wrap mb-4">
        {PRESET_TIMES.map((t) => (
          <button
            key={t}
            onClick={() => handlePreset(t)}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
              selectedPreset === t
                ? 'bg-orange-500 text-white'
                : 'bg-white/5 text-slate-400 hover:bg-white/10'
            }`}
          >
            {t}s
          </button>
        ))}
      </div>

      {/* Timer display */}
      <div className="flex items-center gap-4">
        <div className="relative w-20 h-20">
          <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
            <circle
              cx="40"
              cy="40"
              r="34"
              fill="none"
              stroke={isDone ? '#22c55e' : '#f97316'}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 34}`}
              strokeDashoffset={`${2 * Math.PI * 34 * (1 - progress / 100)}`}
              style={{ transition: 'stroke-dashoffset 1s linear' }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`text-lg font-bold ${isDone ? 'text-green-400' : 'text-white'}`}>
              {isDone ? '✓' : `${mins}:${secs.toString().padStart(2, '0')}`}
            </span>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={toggleTimer}
            className={`w-12 h-12 rounded-full flex items-center justify-center btn-primary transition-all`}
          >
            {isRunning ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <button
            onClick={reset}
            className="w-12 h-12 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all"
          >
            <RotateCcw size={16} className="text-slate-400" />
          </button>
        </div>
      </div>
      {isDone && (
        <p className="text-green-400 text-sm font-medium mt-3 animate-pulse">
          ✅ Rest complete — next set!
        </p>
      )}
    </div>
  );
};

export default SetTimer;
