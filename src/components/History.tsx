import { Clock, Trash2, CheckSquare, Square } from 'lucide-react';
import { useState } from 'react';
import { MoodEntry } from '../types';

interface HistoryProps {
  entries: MoodEntry[];
  onClearHistory: (ids?: string[]) => void;
}

export default function History({ entries, onClearHistory }: HistoryProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  if (entries.length === 0) return null;

  const toggleSelect = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === entries.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(entries.map(e => e.id));
    }
  };

  const handleClearSelected = () => {
    if (selectedIds.length > 0) {
      onClearHistory(selectedIds);
      setSelectedIds([]);
    }
  };

  return (
    <div className="mt-16 w-full max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3 text-slate-500">
          <Clock size={24} />
          <h2 className="text-2xl font-bold">Your Vibe History</h2>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={toggleSelectAll}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            {selectedIds.length === entries.length ? <CheckSquare size={18} /> : <Square size={18} />}
            {selectedIds.length === entries.length ? 'Deselect All' : 'Select All'}
          </button>
          
          {selectedIds.length > 0 && (
            <button
              onClick={handleClearSelected}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            >
              <Trash2 size={18} />
              Clear Selected ({selectedIds.length})
            </button>
          )}
          
          <button
            onClick={() => onClearHistory()}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {entries.map((entry) => (
          <div 
            key={entry.id} 
            onClick={() => toggleSelect(entry.id)}
            className={`glass-card flex items-center gap-4 py-4 cursor-pointer transition-all border-2 ${
              selectedIds.includes(entry.id) 
                ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20' 
                : 'border-transparent'
            }`}
          >
            <div className="flex items-center gap-4 flex-1">
              <div className={`p-1 rounded ${selectedIds.includes(entry.id) ? 'text-indigo-600' : 'text-slate-300'}`}>
                {selectedIds.includes(entry.id) ? <CheckSquare size={20} /> : <Square size={20} />}
              </div>
              <span className="text-3xl">{entry.emoji}</span>
              <div>
                <p className="font-semibold">{entry.category}</p>
                <p className="text-sm text-slate-500 truncate max-w-[200px] sm:max-w-md">
                  {entry.text}
                </p>
              </div>
            </div>
            <div className="text-right pr-2">
              <p className="text-xs text-slate-400">
                {new Date(entry.timestamp).toLocaleDateString()}
              </p>
              <p className="text-xs text-slate-400">
                {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
