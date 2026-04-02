import React from 'react';

interface AICoachProps {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  steps: number;
  workoutDone: boolean;
}

const AICoach: React.FC<AICoachProps> = ({ calories, protein, carbs, fat, steps, workoutDone }) => {
  const messages: { type: 'warn' | 'success' | 'info'; text: string }[] = [];

  const proteinGap = 130 - protein;
  const carbsOver = carbs - 40;
  const fatOver = fat - 35;
  const calOver = calories - 1100;

  if (calOver > 0) {
    messages.push({ type: 'warn', text: `🔥 ${calOver.toFixed(0)} kcal over limit. Skip next snack or walk it off.` });
  }
  if (proteinGap > 0 && proteinGap < 130) {
    messages.push({ type: 'info', text: `💪 Need ${proteinGap.toFixed(0)}g more protein — add soy chunks or whey isolate.` });
  }
  if (carbsOver > 0) {
    messages.push({ type: 'warn', text: `⚡ ${carbsOver.toFixed(0)}g carbs over limit. Avoid any more carbs today.` });
  }
  if (fatOver > 0) {
    messages.push({ type: 'warn', text: `🧈 ${fatOver.toFixed(0)}g fat over limit. Keep next meal fat-free.` });
  }
  if (steps < 12000) {
    const stepsLeft = 12000 - steps;
    messages.push({ type: 'info', text: `🚶 ${stepsLeft.toLocaleString()} more steps to hit 12k goal.` });
  }
  if (!workoutDone) {
    messages.push({ type: 'info', text: `🏋️ Today's workout isn't marked done. Complete it before 9 PM!` });
  }

  if (
    calories <= 1100 &&
    protein >= 120 &&
    carbs <= 40 &&
    fat <= 35 &&
    steps >= 12000 &&
    workoutDone
  ) {
    messages.push({ type: 'success', text: `🎉 Perfect day! All targets hit. You're in fat-burning mode.` });
  }

  if (messages.length === 0) {
    messages.push({ type: 'info', text: `📊 Log your meals to get personalized coaching.` });
  }

  const colorMap = {
    warn: 'border-red-500/30 bg-red-500/5 text-red-300',
    success: 'border-green-500/30 bg-green-500/5 text-green-300',
    info: 'border-orange-500/30 bg-orange-500/5 text-orange-200',
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-sm">
          🤖
        </div>
        <div>
          <p className="text-sm font-semibold text-white">AI Coach</p>
          <p className="text-xs text-slate-500">Real-time guidance</p>
        </div>
      </div>
      <div className="space-y-2">
        {messages.map((msg, i) => (
          <div key={i} className={`rounded-lg px-3 py-2.5 border text-sm ${colorMap[msg.type]}`}>
            {msg.text}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AICoach;
