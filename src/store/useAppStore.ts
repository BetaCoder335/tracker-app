import { create } from 'zustand';
import { persist } from 'zustand/middleware';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { DayLog, MealEntry, WeightLog } from '../types';
import { format } from 'date-fns';

interface AppStore {
  logs: Record<string, DayLog>;
  weightLogs: WeightLog[];
  streak: number;
  startDate: string;
  startWeight: number;
  goalWeight: number;
  activeTab: string;

  // Actions
  setActiveTab: (tab: string) => void;
  addMealEntry: (date: string, entry: MealEntry) => void;
  removeMealEntry: (date: string, entryId: string) => void;
  updateSteps: (date: string, steps: number) => void;
  logWeight: (date: string, weight: number) => void;
  toggleExercise: (date: string, exerciseId: string) => void;
  setWorkoutCompleted: (date: string, completed: boolean) => void;
  updateStreak: () => void;
  getTodayLog: () => DayLog;
  getTodayMacros: () => { calories: number; protein: number; carbs: number; fat: number };
}

const today = () => format(new Date(), 'yyyy-MM-dd');

const defaultLog = (date: string): DayLog => ({
  date,
  meals: [],
  steps: 0,
  weight: undefined,
  workoutCompleted: false,
  completedExercises: [],
});

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      logs: {},
      weightLogs: [],
      streak: 0,
      startDate: format(new Date(), 'yyyy-MM-dd'),
      startWeight: 128,
      goalWeight: 117,
      activeTab: 'dashboard',

      setActiveTab: (tab) => set({ activeTab: tab }),

      getTodayLog: () => {
        const date = today();
        const { logs } = get();
        if (!logs[date]) {
          return defaultLog(date);
        }
        return logs[date];
      },

      getTodayMacros: () => {
        const log = get().getTodayLog();
        return log.meals.reduce(
          (acc, meal) => ({
            calories: acc.calories + meal.calories,
            protein: acc.protein + meal.protein,
            carbs: acc.carbs + meal.carbs,
            fat: acc.fat + meal.fat,
          }),
          { calories: 0, protein: 0, carbs: 0, fat: 0 }
        );
      },

      addMealEntry: (date, entry) => {
        set((state) => {
          const existing = state.logs[date] || defaultLog(date);
          return {
            logs: {
              ...state.logs,
              [date]: {
                ...existing,
                meals: [...existing.meals, entry],
              },
            },
          };
        });
      },

      removeMealEntry: (date, entryId) => {
        set((state) => {
          const existing = state.logs[date] || defaultLog(date);
          return {
            logs: {
              ...state.logs,
              [date]: {
                ...existing,
                meals: existing.meals.filter((m) => m.id !== entryId),
              },
            },
          };
        });
      },

      updateSteps: (date, steps) => {
        set((state) => {
          const existing = state.logs[date] || defaultLog(date);
          return {
            logs: {
              ...state.logs,
              [date]: { ...existing, steps },
            },
          };
        });
      },

      logWeight: (date, weight) => {
        set((state) => {
          const existing = state.logs[date] || defaultLog(date);
          const newWeightLogs = state.weightLogs.filter((w) => w.date !== date);
          return {
            logs: {
              ...state.logs,
              [date]: { ...existing, weight },
            },
            weightLogs: [...newWeightLogs, { date, weight }].sort((a, b) =>
              a.date.localeCompare(b.date)
            ),
          };
        });
      },

      toggleExercise: (date, exerciseId) => {
        set((state) => {
          const existing = state.logs[date] || defaultLog(date);
          const isCompleted = existing.completedExercises.includes(exerciseId);
          return {
            logs: {
              ...state.logs,
              [date]: {
                ...existing,
                completedExercises: isCompleted
                  ? existing.completedExercises.filter((id) => id !== exerciseId)
                  : [...existing.completedExercises, exerciseId],
              },
            },
          };
        });
      },

      setWorkoutCompleted: (date, completed) => {
        set((state) => {
          const existing = state.logs[date] || defaultLog(date);
          return {
            logs: {
              ...state.logs,
              [date]: { ...existing, workoutCompleted: completed },
            },
          };
        });
      },

      updateStreak: () => {
        const { logs } = get();
        let streak = 0;
        const current = new Date();
        for (let i = 0; i < 30; i++) {
          const d = new Date(current);
          d.setDate(d.getDate() - i);
          const dateStr = format(d, 'yyyy-MM-dd');
          const log = logs[dateStr];
          if (!log) break;
          const macros = log.meals.reduce(
            (acc, m) => ({ ...acc, protein: acc.protein + m.protein }),
            { protein: 0 }
          );
          if (macros.protein >= 120) {
            streak++;
          } else {
            break;
          }
        }
        set({ streak });
      },
    }),
    {
      name: 'leancut-storage',
    }
  )
);
