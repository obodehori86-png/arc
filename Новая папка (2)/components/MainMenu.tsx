import React from 'react';
import { Play, Sparkles, BookOpen, Skull, Bot } from 'lucide-react';

interface Props {
  onStart: () => void;
  onBestiary: () => void;
  onAiTerminal: () => void;
}

export const MainMenu: React.FC<Props> = ({ onStart, onBestiary, onAiTerminal }) => {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/95 z-50 text-white bg-[url('https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?q=80&w=2072&auto=format&fit=crop')] bg-cover bg-center bg-blend-multiply">
      <div className="mb-12 flex flex-col items-center">
        <div className="relative mb-6">
            <div className="absolute inset-0 bg-sky-500 blur-[60px] opacity-30 animate-pulse"></div>
            <Sparkles className="w-24 h-24 text-sky-400 relative z-10" />
        </div>
        <h1 className="text-8xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-sky-300 via-sky-100 to-purple-400 drop-shadow-[0_0_15px_rgba(56,189,248,0.5)]">
          PROJECT<br/>SURVIVAL
        </h1>
        <div className="w-full h-px bg-gradient-to-r from-transparent via-sky-500 to-transparent mt-6 mb-2"></div>
        <p className="text-sky-200/60 font-mono tracking-[0.2em] text-sm uppercase">Prototype Build v0.9.3 // Neural Link Active</p>
      </div>

      <div className="flex flex-col gap-6 w-full max-w-sm">
        <button 
            onClick={onStart}
            className="group relative px-8 py-5 bg-slate-900/80 backdrop-blur-md border border-sky-900 hover:border-sky-400 transition-all duration-300 flex items-center justify-center gap-4 clip-path-polygon hover:shadow-[0_0_30px_rgba(56,189,248,0.3)]"
            style={{ clipPath: 'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)' }}
        >
            <Play className="w-6 h-6 text-sky-400 group-hover:text-white transition-colors group-hover:scale-110 duration-300" />
            <span className="text-2xl font-bold tracking-widest text-sky-100 group-hover:text-white">INITIATE RUN</span>
            <div className="absolute inset-0 bg-sky-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>

        <button 
            onClick={onAiTerminal}
            className="group relative px-8 py-5 bg-slate-900/80 backdrop-blur-md border border-indigo-900 hover:border-indigo-400 transition-all duration-300 flex items-center justify-center gap-4 clip-path-polygon hover:shadow-[0_0_30px_rgba(99,102,241,0.3)]"
            style={{ clipPath: 'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)' }}
        >
            <Bot className="w-6 h-6 text-indigo-400 group-hover:text-white transition-colors group-hover:scale-110 duration-300" />
            <span className="text-2xl font-bold tracking-widest text-indigo-100 group-hover:text-white">NEURAL UPLINK</span>
            <div className="absolute inset-0 bg-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>

        <button 
            onClick={onBestiary}
            className="group relative px-8 py-5 bg-slate-900/80 backdrop-blur-md border border-purple-900 hover:border-purple-400 transition-all duration-300 flex items-center justify-center gap-4 clip-path-polygon hover:shadow-[0_0_30px_rgba(168,85,247,0.3)]"
            style={{ clipPath: 'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)' }}
        >
            <BookOpen className="w-6 h-6 text-purple-400 group-hover:text-white transition-colors group-hover:scale-110 duration-300" />
            <span className="text-2xl font-bold tracking-widest text-purple-100 group-hover:text-white">ARCHIVES</span>
            <div className="absolute inset-0 bg-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>
      </div>
    </div>
  );
};