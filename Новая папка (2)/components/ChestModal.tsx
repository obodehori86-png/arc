import React, { useEffect, useState } from 'react';
import { Artifact, UpgradeOption } from '../types';
import { ARTIFACTS_POOL } from '../constants';
import { Gem, Star, Clock, Move, Magnet, Heart, Skull, Feather, Battery, Gift, Eye, Book } from 'lucide-react';

interface Props {
  onConfirm: (option: UpgradeOption) => void;
  rarity: 'COMMON' | 'LEGENDARY';
  inventory: Artifact[];
}

export const ChestModal: React.FC<Props> = ({ onConfirm, rarity, inventory }) => {
  const [options, setOptions] = useState<Artifact[]>([]);

  useEffect(() => {
    // Artifact Selection Logic - 3 Choices
    const available = ARTIFACTS_POOL.filter(a => {
        const currentCount = inventory.filter(inv => inv.id === a.id).length;
        // Limit Logic: if maxStacks > 0 and we reached it, don't show
        return a.maxStacks === 0 || currentCount < a.maxStacks;
    });

    // Filter by rarity
    let pool = rarity === 'LEGENDARY' 
        ? available.filter(a => a.rarity === 'LEGENDARY' || a.rarity === 'MYTHIC')
        : available.filter(a => a.rarity === 'COMMON' || a.rarity === 'RARE');
    
    if (pool.length === 0) pool = available; // Fallback

    const choices: Artifact[] = [];
    const poolCopy = [...pool];

    // Pick 3 unique
    for (let i = 0; i < 3; i++) {
        if (poolCopy.length === 0) break;
        const idx = Math.floor(Math.random() * poolCopy.length);
        choices.push(poolCopy[idx]);
        poolCopy.splice(idx, 1);
    }

    setOptions(choices);
  }, []);

  const getIcon = (iconStr: string) => {
    const props = { className: "w-10 h-10 text-white" };
    switch(iconStr) {
      case 'ruby': return <Gem {...props} className="text-red-500" />;
      case 'uranium': return <Star {...props} className="text-green-400" />;
      case 'watch': return <Clock {...props} className="text-yellow-200" />;
      case 'broom': return <Move {...props} className="text-amber-600" />;
      case 'magnet': return <Magnet {...props} className="text-gray-400" />;
      case 'core': return <Gem {...props} className="text-fuchsia-500" />;
      case 'heart': return <Heart {...props} className="text-pink-500" />;
      case 'skull': return <Skull {...props} className="text-slate-200" />;
      case 'battery': return <Battery {...props} className="text-cyan-400" />;
      case 'lens': return <Eye {...props} className="text-blue-300" />;
      case 'book': return <Book {...props} className="text-amber-800" />;
      case 'contract': return <Skull {...props} className="text-red-800" />;
      default: return <Star {...props} />;
    }
  };

  const handleSelect = (art: Artifact) => {
    onConfirm({
        id: art.id,
        name: art.name,
        description: art.description,
        type: 'ARTIFACT',
        icon: art.icon,
        rarity: art.rarity,
        artifactData: art
    });
  };

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-50 animate-in zoom-in duration-200">
      <div className="max-w-5xl w-full p-8 flex flex-col items-center">
        <h2 className="text-4xl font-black text-amber-400 mb-8 uppercase tracking-widest drop-shadow-md">Select Artifact</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
            {options.map((art) => {
                 const currentCount = inventory.filter(i => i.id === art.id).length;
                 const isMaxed = art.maxStacks > 0 && currentCount >= art.maxStacks;

                 return (
                     <button 
                        key={art.id}
                        onClick={() => handleSelect(art)}
                        disabled={isMaxed}
                        className={`bg-slate-900 border-2 rounded-xl p-6 flex flex-col items-center hover:scale-105 transition-all
                            ${art.rarity === 'LEGENDARY' ? 'border-orange-500 shadow-orange-500/20 shadow-lg' : 'border-slate-700 hover:border-sky-500'}
                        `}
                     >
                         <div className="mb-4 bg-slate-950 p-4 rounded-full">{getIcon(art.icon)}</div>
                         <h3 className="text-xl font-bold text-white mb-1">{art.name}</h3>
                         <span className={`text-xs font-bold px-2 py-0.5 rounded mb-4 ${art.rarity === 'LEGENDARY' ? 'bg-orange-500 text-black' : 'bg-slate-700 text-slate-300'}`}>{art.rarity}</span>
                         <p className="text-center text-slate-300 text-sm mb-4">{art.description}</p>
                         
                         {art.maxStacks > 0 && (
                             <div className="mt-auto text-xs text-slate-500">
                                 Owned: {currentCount} / {art.maxStacks}
                             </div>
                         )}
                     </button>
                 )
            })}
        </div>
      </div>
    </div>
  );
};