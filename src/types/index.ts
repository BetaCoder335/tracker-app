export interface MacroTargets {
  calories: number;
  protein: number;
  carbsMin: number;
  carbsMax: number;
  fatMin: number;
  fatMax: number;
}

export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize: string;
  category: 'veg' | 'non-veg';
}

export interface MealEntry {
  id: string;
  foodItemId: string;
  foodName: string;
  quantity: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  mealSlot: 'meal1' | 'preworkout' | 'postworkout' | 'dinner';
  time: string;
}

export interface DayLog {
  date: string;
  meals: MealEntry[];
  steps: number;
  weight?: number;
  workoutCompleted: boolean;
  completedExercises: string[];
}

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  equipment: string;
  notes?: string;
}

export interface WorkoutDay {
  day: string;
  label: string;
  type: 'rest' | 'workout' | 'light';
  exercises: Exercise[];
}

export interface WeightLog {
  date: string;
  weight: number;
}

export interface AppState {
  logs: Record<string, DayLog>;
  weightLogs: WeightLog[];
  streak: number;
  startDate: string;
  startWeight: number;
  goalWeight: number;
}
