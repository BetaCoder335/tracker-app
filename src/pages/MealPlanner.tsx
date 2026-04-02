import React, { useState } from 'react';
import { format } from 'date-fns';
import { Plus, Trash2, AlertTriangle, CheckCircle } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { FOOD_DATABASE, MEAL_SLOTS } from '../data/foodDatabase';
import { MealEntry } from '../types';

const MealPlanner: React.FC = () => {
  const { getTodayLog, addMealEntry, removeMealEntry, getTodayMacros } = useAppStore();
  const today = format(new Date(), 'yyyy-MM-dd');
  const todayLog = getTodayLog();
  const macros = getTodayMacros();

  const [showAddForm, setShowAddForm] = useState<string | null>(null);
  const [selectedFood, setSelectedFood] = useState('');
  const [quantity, setQuantity] = useState(100);
  const [filter, setFilter] = useState<'all' | 'veg' | 'non-veg'>('all');

  const filteredFoods = FOOD_DATABASE.filter(
    (f) => filter === 'all' || f.category === filter
  );

  const handleAddMeal = (slotId: string) => {
    const food = FOOD_DATABASE.find((f) => f.id === selectedFood);
    if (!food || !selectedFood) return;

    const multiplier = quantity / 100;
    const entry: MealEntry = {
      id: `${Date.now()}-${Math.random()}`,
      foodItemId: food.id,
      foodName: food.name,
      quantity,
      calories: +(food.calories * multiplier).toFixed(1),
      protein: +(food.protein * multiplier).toFixed(1),
      carbs: +(food.carbs * multiplier).toFixed(1),
      fat: +(food.fat * multiplier).toFixed(1),
      mealSlot: slotId as MealEntry['mealSlot'],
      time: '',
    };

    addMealEntry(today, entry);
    setShowAddForm(null);
    setSelectedFood('');
    setQuantity(100);
  };

  const getMealsBySlot = (slotId: string) => {
    return todayLog.meals.filter((m) => m.mealSlot === slotId);
  };

  const getSlotMacros = (slotId: string) => {
    const meals = getMealsBySlot(slotId);
    return meals.reduce(
      (acc, m) => ({
        calories: acc.calories + m.calories,
        protein: acc.protein + m.protein,
        carbs: acc.carbs + m.carbs,
        fat: acc.fat + m.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  };

  const selectedFoodItem = FOOD_DATABASE.find((f) => f.id === selectedFood);
  const preview = selectedFoodItem
    ? {
        calories: +((selectedFoodItem.calories * quantity) / 100).toFixed(1),
        protein: +((selectedFoodItem.protein * quantity) / 100).toFixed(1),
        carbs: +((selectedFoodItem.carbs * quantity) / 100).toFixed(1),
        fat: +((selectedFoodItem.fat * quantity) / 100).toFixed(1),
      }
    : null;

  const alerts = [];
  if (macros.calories > 1100) alerts.push({ type: 'error', msg: `Calories exceed 1100 kcal (${macros.calories.toFixed(0)} kcal)` });
  if (macros.protein < 120 && macros.protein > 0) alerts.push({ type: 'warn', msg: `Protein below 120g — currently ${macros.protein.toFixed(0)}g` });
  if (macros.carbs > 40) alerts.push({ type: 'error', msg: `Carbs exceed 40g limit (${macros.carbs.toFixed(0)}g)` });
  if (macros.fat > 35) alerts.push({ type: 'error', msg: `Fat exceeds 35g limit (${macros.fat.toFixed(0)}g)` });

  return (
    <div className="space-y-5 pb-8 slide-in">
      {/* Header */}
      <div className="glass rounded-2xl p-5 border border-white/5">
        <h2 className="text-xl font-bold text-white mb-1">🍽️ Meal Planner</h2>
        <p className="text-slate-400 text-sm">Eating window: 1:00 PM – 9:00 PM</p>

        {/* Alerts */}
        {alerts.length > 0 && (
          <div className="mt-4 space-y-2">
            {alerts.map((a, i) => (
              <div
                key={i}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
                  a.type === 'error'
                    ? 'bg-red-500/10 border border-red-500/30 text-red-300'
                    : 'bg-yellow-500/10 border border-yellow-500/30 text-yellow-300'
                }`}
              >
                <AlertTriangle size={14} className="shrink-0" />
                {a.msg}
              </div>
            ))}
          </div>
        )}

        {alerts.length === 0 && macros.calories > 0 && (
          <div className="mt-4 flex items-center gap-2 px-3 py-2 rounded-lg bg-green-500/10 border border-green-500/30 text-green-300 text-sm">
            <CheckCircle size={14} />
            All macros within limits — great job!
          </div>
        )}
      </div>

      {/* Daily Summary */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { label: 'Cal', value: `${macros.calories.toFixed(0)}`, max: 1100, unit: 'kcal', color: 'text-orange-400' },
          { label: 'Pro', value: `${macros.protein.toFixed(0)}g`, max: 130, unit: '', color: 'text-blue-400' },
          { label: 'Carb', value: `${macros.carbs.toFixed(0)}g`, max: 40, unit: '', color: 'text-yellow-400' },
          { label: 'Fat', value: `${macros.fat.toFixed(0)}g`, max: 35, unit: '', color: 'text-purple-400' },
        ].map((m) => {
          const isOver = parseFloat(m.value) > m.max;
          return (
            <div key={m.label} className={`glass rounded-xl p-3 text-center border ${isOver ? 'border-red-500/40' : 'border-white/5'}`}>
              <p className={`text-lg font-bold ${isOver ? 'text-red-400' : m.color}`}>{m.value}</p>
              <p className="text-slate-500 text-xs">{m.label}</p>
            </div>
          );
        })}
      </div>

      {/* Meal Slots */}
      {MEAL_SLOTS.map((slot) => {
        const slotMeals = getMealsBySlot(slot.id);
        const slotMacros = getSlotMacros(slot.id);
        const isOpen = showAddForm === slot.id;

        return (
          <div key={slot.id} className="glass rounded-2xl border border-white/5 overflow-hidden">
            {/* Slot Header */}
            <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{slot.icon}</span>
                <div>
                  <p className="font-semibold text-white">{slot.label}</p>
                  <p className="text-xs text-slate-500">{slot.time}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {slotMeals.length > 0 && (
                  <div className="text-right text-xs text-slate-400">
                    <p>{slotMacros.calories.toFixed(0)} kcal</p>
                    <p>{slotMacros.protein.toFixed(0)}g P</p>
                  </div>
                )}
                <button
                  onClick={() => setShowAddForm(isOpen ? null : slot.id)}
                  className="w-8 h-8 rounded-full btn-primary flex items-center justify-center"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Food entries */}
            {slotMeals.length === 0 && !isOpen && (
              <div className="px-5 py-4 text-slate-600 text-sm text-center">
                No food logged yet
              </div>
            )}

            {slotMeals.map((meal) => (
              <div key={meal.id} className="px-5 py-3 border-b border-white/3 flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{meal.foodName}</p>
                  <p className="text-xs text-slate-500">{meal.quantity}g · {meal.calories.toFixed(0)} kcal</p>
                </div>
                <div className="flex items-center gap-3 ml-3">
                  <div className="text-right text-xs">
                    <p className="text-blue-400">{meal.protein.toFixed(0)}g P</p>
                    <p className="text-slate-500">{meal.carbs.toFixed(0)}C · {meal.fat.toFixed(0)}F</p>
                  </div>
                  <button
                    onClick={() => removeMealEntry(today, meal.id)}
                    className="w-7 h-7 rounded-full bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center transition-all"
                  >
                    <Trash2 size={13} className="text-red-400" />
                  </button>
                </div>
              </div>
            ))}

            {/* Add Form */}
            {isOpen && (
              <div className="px-5 py-4 bg-white/2 space-y-3 fade-in">
                {/* Filter */}
                <div className="flex gap-2">
                  {(['all', 'veg', 'non-veg'] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all ${
                        filter === f ? 'bg-orange-500 text-white' : 'bg-white/5 text-slate-400'
                      }`}
                    >
                      {f === 'all' ? '🌱+🍗 All' : f === 'veg' ? '🌱 Veg' : '🍗 Non-veg'}
                    </button>
                  ))}
                </div>

                {/* Food selector */}
                <select
                  value={selectedFood}
                  onChange={(e) => setSelectedFood(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-orange-500/50"
                >
                  <option value="" className="bg-slate-900">Select food item...</option>
                  {filteredFoods.map((f) => (
                    <option key={f.id} value={f.id} className="bg-slate-900">
                      {f.name} ({f.servingSize})
                    </option>
                  ))}
                </select>

                {/* Quantity */}
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <label className="text-xs text-slate-400 mb-1 block">Quantity (g)</label>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, +e.target.value))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-orange-500/50"
                    />
                  </div>
                  {preview && (
                    <div className="text-xs text-right">
                      <p className="text-orange-400">{preview.calories.toFixed(0)} kcal</p>
                      <p className="text-blue-400">{preview.protein.toFixed(0)}g prot</p>
                      <p className="text-slate-400">{preview.carbs.toFixed(0)}C {preview.fat.toFixed(0)}F</p>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleAddMeal(slot.id)}
                    disabled={!selectedFood}
                    className="flex-1 py-2.5 rounded-xl btn-primary text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Add Food
                  </button>
                  <button
                    onClick={() => setShowAddForm(null)}
                    className="px-4 py-2.5 rounded-xl bg-white/5 text-slate-400 text-sm hover:bg-white/10 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Macro Guide */}
      <div className="glass rounded-2xl p-5 border border-white/5">
        <p className="font-semibold text-white mb-3">📋 Daily Macro Targets</p>
        <div className="space-y-2">
          {[
            { label: 'Calories', target: '1000–1100 kcal', icon: '🔥' },
            { label: 'Protein', target: '120–140g', icon: '💪' },
            { label: 'Carbs', target: '25–40g MAX', icon: '⚡' },
            { label: 'Fats', target: '25–35g MAX', icon: '🧈' },
          ].map((m) => (
            <div key={m.label} className="flex items-center justify-between text-sm">
              <span className="text-slate-400 flex items-center gap-1.5">{m.icon} {m.label}</span>
              <span className="text-white font-medium">{m.target}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MealPlanner;
