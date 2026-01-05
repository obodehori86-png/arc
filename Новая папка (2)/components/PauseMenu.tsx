import React, { useState } from 'react';
import { Play, LogOut, Activity, Backpack, Shield, Zap } from 'lucide-react';
import { Player, Artifact, SpellType, PassiveType } from '../types';

interface Props {
  onResume: () => void;
  onQuit: () => void;
  player: Player | null;
  artifacts: Artifact[];
  spells: Map<SpellType, any>;
  passives: Map<PassiveType, number>;
}

export const PauseMenu: React.FC<Props> = ({ onResume, onQuit, player, artifacts, spells, passives }) => {
  const [activeTab, setActiveTab] = useState<'STATS' | 'INVENTORY'>('STATS');

  const artifactCounts = artifacts.reduce((acc, art) => {
      acc[art.name] = (acc[art.name] || 0) + 1;
      return acc;
  }, {} as Record<string, number>);

  const uniqueArtifacts = Array.from(new Set(artifacts.map(a => a.id)))
    .map(id => artifacts.find(a => a.id === id)!);

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-slate-900/95 backdrop-blur-md z-50 text-white">
      <div className="w-full max-w-5xl h-[80vh] flex flex-col">
          <div className="flex justify-between items-center mb-8 border-b border-slate-700 pb-4">
               <h2 className="text-4xl font-black tracking-widest uppercase text-slate-200">Paused</h2>
               <div className="flex gap-4">
                    <button 
                        onClick={() => setActiveTab('STATS')}
                        className={`px-6 py-2 rounded font-bold transition-all ${activeTab === 'STATS' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                    >
                        STATS
                    </button>
                    <button 
                        onClick={() => setActiveTab('INVENTORY')}
                        className={`px-6 py-2 rounded font-bold transition-all ${activeTab === 'INVENTORY' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                    >
                        GRIMOIRE
                    </button>
               </div>
          </div>

          <div className="flex-1 overflow-y-auto flex gap-8">
               {/* LEFT SIDE: BUTTONS */}
               <div className="w-64 flex flex-col gap-4">
                    <button 
                    onClick={onResume}
                    className="flex items-center justify-center gap-2 px-6 py-4 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-bold transition-all shadow-lg hover:shadow-emerald-500/30 text-xl"
                    >
                    <Play size={24} fill="currentColor" />
                    RESUME
                    </button>
                    
                    <button 
                    onClick={onQuit}
                    className="flex items-center justify-center gap-2 px-6 py-4 bg-red-900/40 hover:bg-red-900/80 hover:text-red-200 border border-red-900/50 rounded-lg font-bold transition-all"
                    >
                    <LogOut size={24} />
                    ABORT RUN
                    </button>
               </div>

               {/* RIGHT SIDE: CONTENT */}
               <div className="flex-1 bg-slate-950/50 rounded-xl p-6 border border-slate-800 overflow-y-auto">
                   {activeTab === 'STATS' && player && (
                       <div className="flex flex-col gap-8">
                           <div className="grid grid-cols-2 gap-8">
                               <div>
                                   <h3 className="text-sky-400 font-bold mb-4 flex items-center gap-2"><Activity /> COMBAT PERFORMANCE</h3>
                                   <div className="space-y-4 font-mono text-sm text-slate-300">
                                       <div className="flex justify-between border-b border-slate-800 pb-1">
                                           <span>Damage Output</span>
                                           <span className="text-emerald-400 font-bold">{(player.damageMultiplier * 100).toFixed(0)}%</span>
                                       </div>
                                       <div className="flex justify-between border-b border-slate-800 pb-1">
                                           <span>Critical Chance</span>
                                           <span className="text-yellow-400 font-bold">{(player.critChance * 100).toFixed(1)}%</span>
                                       </div>
                                       <div className="flex justify-between border-b border-slate-800 pb-1">
                                           <span>Critical Multiplier</span>
                                           <span className="text-yellow-400 font-bold">x{player.critDamage.toFixed(2)}</span>
                                       </div>
                                       <div className="flex justify-between border-b border-slate-800 pb-1">
                                           <span>Area of Effect</span>
                                           <span className="text-emerald-400 font-bold">{(player.areaMultiplier * 100).toFixed(0)}%</span>
                                       </div>
                                       <div className="flex justify-between border-b border-slate-800 pb-1">
                                           <span>Cooldown Speed</span>
                                           <span className="text-sky-400 font-bold">{(100 + (1 - player.cooldownMultiplier) * 100).toFixed(0)}%</span>
                                       </div>
                                   </div>
                               </div>
                               <div>
                                   <h3 className="text-emerald-400 font-bold mb-4 flex items-center gap-2"><Shield /> SURVIVABILITY</h3>
                                   <div className="space-y-4 font-mono text-sm text-slate-300">
                                       <div className="flex justify-between border-b border-slate-800 pb-1">
                                           <span>Max Health</span>
                                           <span className="text-white font-bold">{Math.floor(player.maxHp)}</span>
                                       </div>
                                       <div className="flex justify-between border-b border-slate-800 pb-1">
                                           <span>Regeneration</span>
                                           <span className="text-emerald-400 font-bold">{player.regen.toFixed(1)} / sec</span>
                                       </div>
                                       <div className="flex justify-between border-b border-slate-800 pb-1">
                                           <span>Movement Speed</span>
                                           <span className="text-white font-bold">{(player.speedMultiplier * 100).toFixed(0)}%</span>
                                       </div>
                                       <div className="flex justify-between border-b border-slate-800 pb-1">
                                           <span>Pickup Radius</span>
                                           <span className="text-white font-bold">{player.pickupRange}</span>
                                       </div>
                                   </div>
                               </div>
                           </div>
                       </div>
                   )}

                   {activeTab === 'INVENTORY' && (
                       <div className="space-y-8">
                           <div>
                               <h3 className="text-purple-400 font-bold mb-4 flex items-center gap-2"><Zap /> ACTIVE SPELLS</h3>
                               <div className="grid grid-cols-2 gap-4">
                                   {Array.from(spells.entries()).map(([type, stats]) => (
                                       <div key={type} className={`bg-slate-900 p-4 rounded border ${stats.isEvolved ? 'border-amber-500 shadow-amber-900/20 shadow-md' : 'border-slate-700'} flex justify-between items-center`}>
                                           <div>
                                               <div className={`font-bold ${stats.isEvolved ? 'text-amber-400' : 'text-white'}`}>
                                                   {type}
                                               </div>
                                               <div className="text-xs text-slate-500">Level {stats.level} {stats.isEvolved && "• EVOLVED"}</div>
                                           </div>
                                           <div className="text-right text-xs font-mono text-slate-400">
                                               <div>DMG: {Math.floor(stats.damage * (player?.damageMultiplier || 1))}</div>
                                               <div>CD: {(stats.cooldown * (player?.cooldownMultiplier || 1)).toFixed(2)}s</div>
                                           </div>
                                       </div>
                                   ))}
                               </div>
                           </div>

                           <div>
                               <h3 className="text-amber-400 font-bold mb-4 flex items-center gap-2"><Backpack /> ARTIFACTS</h3>
                               <div className="grid grid-cols-3 gap-3">
                                   {uniqueArtifacts.map((art) => (
                                       <div key={art.id} className="bg-slate-900 p-3 rounded border border-slate-800 relative group hover:border-amber-500/50 transition-colors">
                                           <div className="font-bold text-sm text-slate-200">{art.name}</div>
                                           <div className="text-xs text-slate-500">{art.rarity}</div>
                                           <div className="text-xs text-emerald-400 mt-1">{art.description}</div>
                                           <div className="absolute top-2 right-2 bg-slate-800 text-white text-xs px-2 rounded-full border border-slate-600">
                                               x{artifactCounts[art.name]}
                                           </div>
                                       </div>
                                   ))}
                               </div>
                           </div>

                           <div>
                               <h3 className="text-emerald-400 font-bold mb-4">PASSIVE AUGMENTS</h3>
                               <div className="grid grid-cols-3 gap-3">
                                   {Array.from(passives.entries()).map(([type, level]) => (
                                       <div key={type} className="bg-slate-900 p-3 rounded border border-slate-800 flex justify-between">
                                           <span className="text-slate-300 text-sm">{type}</span>
                                           <span className="text-emerald-500 font-bold">Lvl {level}</span>
                                       </div>
                                   ))}
                               </div>
                           </div>
                       </div>
                   )}
               </div>
          </div>
      </div>
    </div>
  );
};