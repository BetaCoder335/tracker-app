import React from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

interface MacroDonutProps {
  protein: number;
  carbs: number;
  fat: number;
  calories: number;
}

const MacroDonut: React.FC<MacroDonutProps> = ({ protein, carbs, fat, calories }) => {
  const proteinCal = protein * 4;
  const carbsCal = carbs * 4;
  const fatCal = fat * 9;
  const total = proteinCal + carbsCal + fatCal;
  const remaining = Math.max(0, 1100 - calories);

  const data = {
    datasets: [
      {
        data: total > 0 ? [proteinCal, carbsCal, fatCal, remaining] : [0, 0, 0, 1100],
        backgroundColor: [
          'rgba(59, 130, 246, 0.85)',
          'rgba(234, 179, 8, 0.85)',
          'rgba(168, 85, 247, 0.85)',
          'rgba(255, 255, 255, 0.05)',
        ],
        borderColor: [
          'rgba(59, 130, 246, 0.3)',
          'rgba(234, 179, 8, 0.3)',
          'rgba(168, 85, 247, 0.3)',
          'rgba(255, 255, 255, 0.02)',
        ],
        borderWidth: 1,
        hoverOffset: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1a1a2e',
        titleColor: '#e2e8f0',
        bodyColor: '#94a3b8',
        borderColor: 'rgba(249, 115, 22, 0.3)',
        borderWidth: 1,
        callbacks: {
          label: (context: { dataIndex: number; parsed: number }) => {
            const labels = ['Protein', 'Carbs', 'Fat', 'Remaining'];
            const units = [' kcal (P)', ' kcal (C)', ' kcal (F)', ' kcal left'];
            return `${labels[context.dataIndex]}: ${context.parsed.toFixed(0)}${units[context.dataIndex]}`;
          },
        },
      },
    },
  };

  return (
    <div className="relative h-40 w-40 mx-auto">
      <Doughnut data={data} options={options as any} />
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-black text-white">{calories.toFixed(0)}</span>
        <span className="text-xs text-slate-500">kcal</span>
      </div>
    </div>
  );
};

export default MacroDonut;
