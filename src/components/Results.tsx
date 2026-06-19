import { Music, Activity, Quote, RefreshCw, ExternalLink, Play, X, ThumbsUp, ThumbsDown } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Recommendation } from '../types';

interface ResultsProps {
  recommendation: Recommendation;
  emoji: string;
  category: string;
  onRegenerate: () => void;
  onFeedback: (feedback: 'helpful' | 'not-helpful') => void;
  isLoading: boolean;
  currentFeedback?: 'helpful' | 'not-helpful';
}

export default function Results({ 
  recommendation, 
  emoji, 
  category, 
  onRegenerate, 
  onFeedback,
  isLoading,
  currentFeedback 
}: ResultsProps) {
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  const getYouTubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12"
    >
      {/* AI Reaction & Score */}
      <div className="glass-card col-span-1 md:col-span-2 flex flex-col items-center text-center gap-4">
        <div className="text-6xl">{emoji}</div>
        <h2 className="text-3xl font-bold tracking-tight">{category} Vibe</h2>
        <p className="text-xl text-slate-600 dark:text-slate-400 italic">"{recommendation.aiReaction}"</p>
        
        <div className="w-full max-w-md mt-4">
          <div className="flex justify-between mb-2 text-sm font-medium">
            <span>Vibe Score</span>
            <span>{recommendation.vibeScore}%</span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${recommendation.vibeScore}%` }}
              className="h-full vibe-gradient"
            />
          </div>
        </div>

        {/* Feedback Section */}
        <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 w-full flex flex-col items-center gap-3">
          <p className="text-sm font-medium text-slate-500">Did this vibe help you?</p>
          <div className="flex gap-4">
            <button
              onClick={() => onFeedback('helpful')}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
                currentFeedback === 'helpful'
                  ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
                  : 'bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              <ThumbsUp size={18} />
              <span>Yes</span>
            </button>
            <button
              onClick={() => onFeedback('not-helpful')}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
                currentFeedback === 'not-helpful'
                  ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                  : 'bg-slate-100 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              <ThumbsDown size={18} />
              <span>No</span>
            </button>
          </div>
        </div>
      </div>

      {/* Music Recommendation */}
      <div className="glass-card flex flex-col gap-4">
        <div className="flex items-center gap-3 text-indigo-600 dark:text-indigo-400">
          <Music size={24} />
          <h3 className="text-xl font-semibold">Music to Match</h3>
        </div>
        <div className="flex flex-col gap-4 flex-1">
          {recommendation.music.map((song, index) => (
            <div key={index} className="flex flex-col gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
              <div>
                <p className="font-semibold text-slate-900 dark:text-slate-100">{song.title}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{song.artist}</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    const id = getYouTubeId(song.youtubeUrl);
                    if (id) setActiveVideoId(id);
                  }}
                  className="flex items-center justify-center gap-2 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors text-xs font-medium"
                >
                  <Play size={14} />
                  Play In-App
                </button>
                <a
                  href={song.spotifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors text-xs font-medium"
                >
                  <Music size={14} />
                  Spotify
                </a>
                <a
                  href={song.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-xs font-medium col-span-2"
                >
                  <ExternalLink size={14} />
                  YouTube Link
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Video Player Modal */}
      <AnimatePresence>
        {activeVideoId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-4xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl"
            >
              <button
                onClick={() => setActiveVideoId(null)}
                className="absolute top-4 right-4 z-10 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors"
              >
                <X size={24} />
              </button>
              <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube.com/embed/${activeVideoId}?autoplay=1`}
                title="YouTube video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Activity & Quote */}
      <div className="flex flex-col gap-6">
        <div className="glass-card flex-1 flex flex-col gap-3">
          <div className="flex items-center gap-3 text-emerald-600 dark:text-emerald-400">
            <Activity size={24} />
            <h3 className="text-xl font-semibold">Activity Suggestion</h3>
          </div>
          <p className="text-slate-700 dark:text-slate-300">{recommendation.activity}</p>
        </div>
        
        <div className="glass-card flex-1 flex flex-col gap-3">
          <div className="flex items-center gap-3 text-amber-600 dark:text-amber-400">
            <Quote size={24} />
            <h3 className="text-xl font-semibold">Daily Wisdom</h3>
          </div>
          <p className="text-slate-700 dark:text-slate-300 italic">"{recommendation.quote}"</p>
        </div>
      </div>

      <div className="col-span-1 md:col-span-2 flex justify-center mt-4">
        <button
          onClick={onRegenerate}
          disabled={isLoading}
          className="flex items-center gap-2 px-6 py-3 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 rounded-full transition-all font-medium disabled:opacity-50"
        >
          <RefreshCw size={20} className={isLoading ? 'animate-spin' : ''} />
          Regenerate Recommendations
        </button>
      </div>
    </motion.div>
  );
}
