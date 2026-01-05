import React from 'react';
import { CLASSES } from '../constants';
import { Compass, Flame, Star, Ghost, ArrowLeft, Zap, Cloud, Snowflake, Orbit, Sword, Crosshair, Wrench, Shield } from 'lucide-react';

interface Props {
  onSelect: (classId: string) => void;
  onBack: () => void;
}

export const ClassSelection: React.FC<Props> = ({ onSelect, onBack }) => {
  const getIcon = (icon: string) => {
    const props = { className: "w-10 h-10 text-white" };
    switch(icon) {
      case 'compass': return <Compass {...props} className="text-emerald-400" />;
      case 'fire': return <Flame {...props} className="text-orange-400" />;
      case 'star': return <Star {...props} className="text-purple-400" />;
      case 'ghost': return <Ghost {...props} className="text-cyan-400" />;
      case 'zap': return <Zap {...props} className="text-yellow-400" />;
      case 'cloud': return <Cloud {...props} className="text-blue-400" />;
      case 'snowflake': return <Snowflake {...props} className="text-sky-300" />;
      case 'orbit': return <Orbit {...props} className="text-fuchsia-500" />;
      case 'sword': return <Sword {...props} className="text-slate-300" />;
      case 'crosshair': return <Crosshair {...props} className="text-red-500" />;
      case 'wrench': return <Wrench {...props} className="text-orange-500" />;
      case 'shield': return <Shield {...props} className="text-yellow-200" />;
      default: return <Compass {...props} />;
    }
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-slate-950 z-50 overflow-hidden">
      {/* Header */}
      <div className="p-8 flex items-center border-b border-slate-800 bg-slate-950 z-10">
        <button 
          onClick={onBack}
          className="p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors mr-4"
        >
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-3xl md:text-4xl font-black text-white tracking-widest uppercase">Select Subject</h2>
      </div>
      
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 max-w-8xl mx-auto pb-20">
          {CLASSES.map((cls) => (
            <button
              key={cls.id}
              onClick={() => onSelect(cls.id)}
              className="group relative bg-slate-900 border border-slate-800 hover:border-sky-500 rounded-sm p-6 flex flex-col items-center text-center transition-all hover:-translate-y-1 hover:shadow-[0_0_20px_rgba(56,189,248,0.2)] h-full min-h-[250px]"
            >
              <div className="mb-4 p-4 rounded-full bg-slate-950 shadow-inner group-hover:bg-slate-900 transition-colors border border-slate-800 group-hover:border-sky-500/50">
                {getIcon(cls.icon)}
              </div>
              
              <h3 className="text-xl font-black text-white mb-1 uppercase tracking-wider">{cls.name}</h3>
              <div className="text-[10px] font-mono text-sky-400 mb-3 bg-sky-950/30 px-2 py-0.5 rounded border border-sky-900/50 uppercase">
                Weapon: {cls.startingSpell}
              </div>
              
              <p className="text-slate-400 text-xs leading-relaxed font-medium">
                {cls.description}
              </p>

              <div className="absolute inset-0 bg-gradient-to-t from-sky-900/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};