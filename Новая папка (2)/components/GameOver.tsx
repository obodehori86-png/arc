import React from 'react';
import { RotateCcw } from 'lucide-react';

interface Props {
  onRestart: () => void;
  stats: { time: number; level: number };
}

export const GameOver: React.FC<Props> = ({ onRestart, stats }) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-950/90 z-50 text-white animate-in fade-in duration-1000">
      <h1 className="text-8xl font-black text-red-500 mb-2 drop-shadow-[0_5px_5px_rgba(0,0,0,0.8)] tracking-tighter">
        ELIMINATED
      </h1>
      <p className="text-red-200 text-xl mb-12 tracking-widest uppercase opacity-80">Subject vital signs ceased</p>

      <div className="grid grid-cols-2 gap-8 mb-12 w-full max-w-md">
        <div className="bg-black/40 p-6 rounded-lg border border-red-900/50 flex flex-col items-center">
          <span className="text-red-400 text-sm uppercase tracking-wider mb-2">Survival Time</span>
          <span className="text-3xl font-mono font-bold">{formatTime(stats.time)}</span>
        </div>
        <div className="bg-black/40 p-6 rounded-lg border border-red-900/50 flex flex-col items-center">
          <span className="text-red-400 text-sm uppercase tracking-wider mb-2">Level Reached</span>
          <span className="text-3xl font-mono font-bold">{stats.level}</span>
        </div>
      </div>

      <button 
        onClick={onRestart}
        className="group px-8 py-3 bg-red-600 hover:bg-red-500 text-white rounded-full font-bold tracking-wider transition-all flex items-center gap-2 hover:shadow-[0_0_20px_rgba(220,38,38,0.6)]"
      >
        <RotateCcw className="w-5 h-5 group-hover:-rotate-180 transition-transform duration-500" />
        RESTART SIMULATION
      </button>
    </div>
  );
};