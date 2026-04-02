import React, { useState } from 'react';
import { format } from 'date-fns';
import { CheckCircle2, Circle, ChevronDown, ChevronUp, Dumbbell } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { WORKOUT_PLAN } from '../data/workouts';
import SetTimer from '../components/SetTimer';

const DAY_MAP = [6, 0, 1, 2, 3, 4, 5];

const WorkoutPlanner: React.FC = () => {
  const { getTodayLog, toggleExercise, setWorkoutCompleted } = useAppStore();
  const today = format(new Date(), 'yyyy-MM-dd');
  const todayLog = getTodayLog();
  const todayDayIndex = new Date().getDay();

  const [selectedDayIndex, setSelectedDayIndex] = useState(DAY_MAP[todayDayIndex]);
  const [expandedExercise, setExpandedExercise] = useState<string | null>(null);
  const [showTimer, setShowTimer] = useState(false);

  const selectedWorkout = WORKOUT_PLAN[selectedDayIndex];
  const isToday = selectedDayIndex === DAY_MAP[todayDayIndex];

  const completedCount = isToday
    ? selectedWorkout.exercises.filter((e) => todayLog.completedExercises.includes(e.id)).length
    : 0;
  const totalExercises = selectedWorkout.exercises.length;
  const completionPct = totalExercises > 0 ? (completedCount / totalExercises) * 100 : 0;

  const handleToggleExercise = (exerciseId: string) => {
    if (!isToday) return;
    toggleExercise(today, exerciseId);

    // Auto-complete workout if all exercises done
    const newCompleted = todayLog.completedExercises.includes(exerciseId)
      ? todayLog.completedExercises.filter((id) => id !== exerciseId)
      : [...todayLog.completedExercises, exerciseId];

    if (newCompleted.length >= totalExercises && totalExercises > 0) {
      setWorkoutCompleted(today, true);
    } else {
      setWorkoutCompleted(today, false);
    }
  };

  const typeColors = {
    rest: 'bg-slate-500/20 text-slate-400',
    workout: 'bg-orange-500/20 text-orange-400',
    light: 'bg-blue-500/20 text-blue-400',
  };

  return (
    <div className="space-y-5 pb-8 slide-in">
      {/* Header */}
      <div className="glass rounded-2xl p-5 border border-white/5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">🏋️ Workout Planner</h2>
            <p className="text-slate-400 text-sm mt-0.5">Upper body split — no leg days</p>
          </div>
          {isToday && selectedWorkout.type !== 'rest' && (
            <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${
              todayLog.workoutCompleted ? 'bg-green-500/20 text-green-400' : 'bg-orange-500/20 text-orange-400'
            }`}>
              {todayLog.workoutCompleted ? '✓ Complete' : '⚡ Today'}
            </span>
          )}
        </div>
      </div>

      {/* Day Selector */}
      <div className="glass rounded-2xl p-4 border border-white/5">
        <div className="grid grid-cols-7 gap-1">
          {WORKOUT_PLAN.map((workout, i) => {
            const isCurrentDay = i === DAY_MAP[todayDayIndex];
            const isSelected = i === selectedDayIndex;

            return (
              <button
                key={workout.day}
                onClick={() => setSelectedDayIndex(i)}
                className={`flex flex-col items-center py-3 px-1 rounded-xl transition-all ${
                  isSelected
                    ? 'bg-gradient-to-b from-orange-500 to-red-500 shadow-lg shadow-orange-500/20'
                    : isCurrentDay
                    ? 'bg-orange-500/10 border border-orange-500/30'
                    : 'bg-white/3 hover:bg-white/8'
                }`}
              >
                <span className={`text-xs font-bold ${isSelected ? 'text-white' : isCurrentDay ? 'text-orange-400' : 'text-slate-400'}`}>
                  {workout.day.slice(0, 3)}
                </span>
                <span className="text-lg mt-1">
                  {workout.type === 'rest' ? '😴' : workout.type === 'light' ? '🚶' : '💪'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Workout */}
      <div className="glass rounded-2xl border border-white/5 overflow-hidden">
        <div className="px-5 py-4 border-b border-white/5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-bold text-white">{selectedWorkout.label}</p>
              <p className="text-sm text-slate-500">{selectedWorkout.day}</p>
            </div>
            <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${typeColors[selectedWorkout.type]}`}>
              {selectedWorkout.type}
            </span>
          </div>

          {selectedWorkout.type !== 'rest' && totalExercises > 0 && (
            <div className="mt-3">
              <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                <span>{completedCount}/{totalExercises} exercises</span>
                <span>{completionPct.toFixed(0)}% complete</span>
              </div>
              <div className="progress-bar-track h-2">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 to-red-500 transition-all duration-500"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {selectedWorkout.type === 'rest' ? (
          <div className="px-5 py-10 text-center">
            <p className="text-5xl mb-4">😴</p>
            <p className="text-white font-semibold text-lg">Rest & Recover</p>
            <p className="text-slate-400 text-sm mt-2">Muscles grow during rest. Stay active with walks.</p>
            <p className="text-slate-500 text-xs mt-1">Keep steps at 12k+ today!</p>
          </div>
        ) : (
          <div>
            {selectedWorkout.exercises.map((exercise) => {
              const isCompleted = isToday && todayLog.completedExercises.includes(exercise.id);
              const isExpanded = expandedExercise === exercise.id;

              return (
                <div
                  key={exercise.id}
                  className={`border-b border-white/3 last:border-0 transition-all ${
                    isCompleted ? 'bg-green-500/3' : ''
                  }`}
                >
                  <div className="px-5 py-4">
                    <div className="flex items-start gap-3">
                      {/* Checkbox */}
                      <button
                        onClick={() => handleToggleExercise(exercise.id)}
                        className={`mt-0.5 shrink-0 transition-all ${isToday ? 'cursor-pointer' : 'cursor-default opacity-50'}`}
                        disabled={!isToday}
                      >
                        {isCompleted ? (
                          <CheckCircle2 size={22} className="text-green-400" />
                        ) : (
                          <Circle size={22} className="text-slate-600" />
                        )}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className={`font-medium text-sm ${isCompleted ? 'text-slate-400 line-through' : 'text-white'}`}>
                            {exercise.name}
                          </p>
                          <button
                            onClick={() => setExpandedExercise(isExpanded ? null : exercise.id)}
                            className="text-slate-500 hover:text-slate-300 transition-colors shrink-0"
                          >
                            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                        <div className="flex items-center gap-3 mt-1 flex-wrap">
                          <span className="text-xs px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-400 font-medium">
                            {exercise.sets} sets × {exercise.reps}
                          </span>
                          <span className="text-xs text-slate-500 flex items-center gap-1">
                            <Dumbbell size={11} /> {exercise.equipment}
                          </span>
                        </div>
                      </div>
                    </div>

                    {isExpanded && exercise.notes && (
                      <div className="mt-3 ml-8 px-3 py-2 rounded-lg bg-white/3 fade-in">
                        <p className="text-xs text-slate-400">💡 {exercise.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Mark Complete */}
            {isToday && (
              <div className="px-5 py-4 border-t border-white/5">
                <button
                  onClick={() => setWorkoutCompleted(today, !todayLog.workoutCompleted)}
                  className={`w-full py-3 rounded-xl font-semibold text-sm transition-all ${
                    todayLog.workoutCompleted
                      ? 'bg-green-500/20 border border-green-500/30 text-green-400'
                      : 'btn-primary'
                  }`}
                >
                  {todayLog.workoutCompleted ? '✓ Workout Complete!' : '✓ Mark Workout Done'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Rest Timer */}
      {selectedWorkout.type !== 'rest' && (
        <>
          <button
            onClick={() => setShowTimer(!showTimer)}
            className="w-full py-3 glass rounded-2xl border border-white/5 text-slate-400 text-sm hover:border-orange-500/30 transition-all"
          >
            {showTimer ? '▲ Hide Timer' : '⏱ Show Rest Timer'}
          </button>
          {showTimer && <SetTimer />}
        </>
      )}

      {/* Equipment List */}
      <div className="glass rounded-2xl p-5 border border-white/5">
        <p className="font-semibold text-white mb-3">🏋️ Equipment Available</p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { name: 'Dumbbells', icon: '🏋️' },
            { name: 'Flat Bench', icon: '🪑' },
            { name: 'Lat Pulldown', icon: '⬇️' },
            { name: 'Seated Row', icon: '🔄' },
            { name: 'Face Pull Machine', icon: '🎯' },
            { name: 'Pull-Up Bar', icon: '🔝' },
          ].map((eq) => (
            <div key={eq.name} className="flex items-center gap-2 bg-white/3 rounded-xl px-3 py-2">
              <span>{eq.icon}</span>
              <span className="text-sm text-slate-300">{eq.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WorkoutPlanner;
