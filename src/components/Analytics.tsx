import { BarChart3 } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { MoodEntry, MoodCategory } from '../types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface AnalyticsProps {
  entries: MoodEntry[];
}

export default function Analytics({ entries }: AnalyticsProps) {
  if (entries.length === 0) return null;

  const categories: MoodCategory[] = ['Happy', 'Sad', 'Stressed', 'Energetic', 'Calm', 'Angry'];
  const dataMap = entries.reduce((acc, entry) => {
    acc[entry.category] = (acc[entry.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const data = {
    labels: categories,
    datasets: [
      {
        label: 'Mood Frequency',
        data: categories.map(cat => dataMap[cat] || 0),
        backgroundColor: [
          'rgba(251, 191, 36, 0.8)', // Happy
          'rgba(96, 165, 250, 0.8)',  // Sad
          'rgba(168, 85, 247, 0.8)',  // Stressed
          'rgba(248, 113, 113, 0.8)', // Energetic
          'rgba(52, 211, 153, 0.8)',  // Calm
          'rgba(239, 68, 68, 0.8)',   // Angry
        ],
        borderRadius: 8,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
      },
    },
  };

  const mostCommon = categories.reduce((a, b) => (dataMap[a] || 0) > (dataMap[b] || 0) ? a : b);

  return (
    <div className="mt-16 w-full max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6 text-slate-500">
        <BarChart3 size={24} />
        <h2 className="text-2xl font-bold">Vibe Analytics</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card md:col-span-2">
          <Bar data={data} options={options} />
        </div>
        <div className="glass-card flex flex-col justify-center items-center text-center gap-4">
          <h3 className="text-lg font-medium text-slate-500">Dominant Mood</h3>
          <p className="text-4xl font-bold text-indigo-600 dark:text-indigo-400">{mostCommon}</p>
          <p className="text-sm text-slate-400">Based on your last {entries.length} entries</p>
        </div>
      </div>
    </div>
  );
}
