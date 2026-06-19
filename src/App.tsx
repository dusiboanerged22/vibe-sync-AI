import { useState, useEffect, useRef } from 'react';
import { Moon, Sun, Sparkles } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import MoodInput from './components/MoodInput';
import Results from './components/Results';
import History from './components/History';
import Analytics from './components/Analytics';
import { analyzeMood } from './services/geminiService';
import { MoodEntry } from './types';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentEntry, setCurrentEntry] = useState<MoodEntry | null>(null);
  const [history, setHistory] = useState<MoodEntry[]>([]);
  const [lastInput, setLastInput] = useState('');
  
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll();
  
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -200]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -500]);
  const y3 = useTransform(scrollYProgress, [0, 1], [0, 300]);
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 45]);

  useEffect(() => {
    const savedHistory = localStorage.getItem('vibe_history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
    
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDark(true);
    }
  }, []);

  useEffect(() => {
    document.body.classList.toggle('dark', isDark);
  }, [isDark]);

  const handleFeedback = async (feedback: 'helpful' | 'not-helpful') => {
    if (!currentEntry) return;

    const updatedEntry = { ...currentEntry, feedback };
    setCurrentEntry(updatedEntry);

    const updatedHistory = history.map(entry => 
      entry.id === currentEntry.id ? updatedEntry : entry
    );
    setHistory(updatedHistory);
    localStorage.setItem('vibe_history', JSON.stringify(updatedHistory));

    // If user is not satisfied, immediately try to find a better vibe
    if (feedback === 'not-helpful' && lastInput) {
      handleAnalyze(lastInput, true);
    }
  };

  const handleAnalyze = async (text: string, isRetry: boolean = false) => {
    setIsLoading(true);
    setLastInput(text);
    
    // Create history context for the AI
    const historyContext = history
      .filter(entry => entry.feedback)
      .slice(0, 10) // Increase context window for better learning
      .map(entry => `Mood: ${entry.text}, Category: ${entry.category}, Feedback: ${entry.feedback === 'helpful' ? 'Liked' : 'Disliked'} (Music: ${entry.recommendation.music.map(m => m.title).join(', ')})`)
      .join('; ');

    const retryContext = isRetry ? "\nIMPORTANT: The user just rejected the previous suggestion for this exact mood. Please provide a completely different set of music and activities that might better suit their current state." : "";

    try {
      const result = await analyzeMood(text, historyContext + retryContext);
      const newEntry: MoodEntry = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        text,
        ...result
      };
      setCurrentEntry(newEntry);
      const updatedHistory = [newEntry, ...history].slice(0, 50);
      setHistory(updatedHistory);
      localStorage.setItem('vibe_history', JSON.stringify(updatedHistory));
    } catch (error) {
      console.error('Analysis failed:', error);
      alert('Failed to analyze your vibe. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegenerate = () => {
    if (lastInput) {
      handleAnalyze(lastInput);
    }
  };

  const handleClearHistory = (ids?: string[]) => {
    let updatedHistory: MoodEntry[];
    if (!ids) {
      // Clear all
      updatedHistory = [];
      setCurrentEntry(null);
    } else {
      // Clear specific IDs
      updatedHistory = history.filter(entry => !ids.includes(entry.id));
      if (currentEntry && ids.includes(currentEntry.id)) {
        setCurrentEntry(null);
      }
    }
    setHistory(updatedHistory);
    localStorage.setItem('vibe_history', JSON.stringify(updatedHistory));
  };

  return (
    <div className="min-h-screen pb-20 relative overflow-hidden" ref={containerRef}>
      {/* Parallax Background Elements */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <motion.div 
          style={{ y: y1, rotate }}
          className="absolute top-20 -left-20 w-64 h-64 bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full blur-3xl"
        />
        <motion.div 
          style={{ y: y2 }}
          className="absolute top-1/2 -right-32 w-96 h-96 bg-purple-500/10 dark:bg-purple-500/5 rounded-full blur-3xl"
        />
        <motion.div 
          style={{ y: y3 }}
          className="absolute -bottom-20 left-1/3 w-80 h-80 bg-pink-500/10 dark:bg-pink-500/5 rounded-full blur-3xl"
        />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/50 dark:bg-slate-950/50 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg vibe-gradient flex items-center justify-center text-white">
              <Sparkles size={18} />
            </div>
            <h1 className="text-xl font-bold tracking-tight">VibeSync AI</h1>
          </div>
          <button
            onClick={() => setIsDark(!isDark)}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 pt-12 relative z-10">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <motion.h2
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-black tracking-tighter mb-4"
          >
            Sync Your <span className="text-gradient vibe-gradient">Vibe</span>
          </motion.h2>
          <p className="text-slate-500 dark:text-slate-400 text-lg max-w-xl mx-auto">
            AI-powered mood analysis and lifestyle recommendations to keep you in sync with your emotions.
          </p>
        </div>

        {/* Input Section */}
        <MoodInput onAnalyze={handleAnalyze} isLoading={isLoading} />

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {currentEntry && (
            <Results
              recommendation={currentEntry.recommendation}
              emoji={currentEntry.emoji}
              category={currentEntry.category}
              onRegenerate={handleRegenerate}
              onFeedback={handleFeedback}
              isLoading={isLoading}
              currentFeedback={currentEntry.feedback}
            />
          )}
        </AnimatePresence>

        {/* Analytics & History */}
        <Analytics entries={history} />
        <History entries={history} onClearHistory={handleClearHistory} />
      </main>
    </div>
  );
}
