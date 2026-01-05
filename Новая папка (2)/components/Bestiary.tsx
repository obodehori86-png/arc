import React, { useState } from 'react';
import { BESTIARY_DATA, FUSION_RECIPES, APEX_RECIPES, SPELL_DEFINITIONS, STATUS_EFFECT_DESCRIPTIONS } from '../constants';
import { EnemyType, SpellType, PassiveType } from '../types';
import { ArrowLeft, Skull, Zap, Link, Plus, Atom, Sparkles, Flame, Radio, CircleDot, CloudLightning, Ghost, Wind, Snowflake, Orbit, Crosshair, Bomb, Shield, BicepsFlexed, Timer, ArrowUpFromLine, Heart, Zap as Fast, Infinity, Activity } from 'lucide-react';

interface Props {
  onBack: () => void;
  killCounts: Record<EnemyType, number>;
  initialTab?: 'ENEMIES' | 'GRIMOIRE';
}

export const Bestiary: React.FC<Props> = ({ onBack, killCounts, initialTab = 'ENEMIES' }) => {
  const [tab, setTab] = useState<'ENEMIES' | 'GRIMOIRE' | 'STATUS'>(initialTab || 'ENEMIES');

  const getIcon = (iconStr: string) => {
    const props = { className: "w-6 h-6" };
    switch(iconStr) {
      case 'bolt': return <Zap {...props} className="text-blue-400" />;
      case 'orbit': return <Radio {...props} className="text-purple-400" />;
      case 'fire': return <Flame {...props} className="text-orange-400" />;
      case 'zone': return <CircleDot {...props} className="text-yellow-400" />;
      case 'thunder': return <CloudLightning {...props} className="text-cyan-400" />;
      case 'ghost': return <Ghost {...props} className="text-teal-200" />;
      case 'wind': return <Wind {...props} className="text-slate-300" />;
      case 'laser': return <Crosshair {...props} className="text-red-500" />;
      case 'mine': return <Bomb {...props} className="text-orange-600" />;
      case 'shield': return <Shield {...props} className="text-yellow-200" />;
      case 'void': return <Infinity {...props} className="text-fuchsia-600" />;
      case 'snowflake': return <ArrowUpFromLine {...props} className="text-sky-300" />;
      case 'plasma': return <Flame {...props} className="text-blue-500" />;
      case 'tesla': return <Zap {...props} className="text-yellow-300" />;
      case 'void-storm': return <Wind {...props} className="text-purple-500" />;
      case 'beam-ice': return <ArrowUpFromLine {...props} className="text-cyan-200" />;
      case 'holy': return <Atom {...props} className="text-amber-400" />;
      case 'bomb-fire': return <Bomb {...props} className="text-red-600" />;
      case 'clap': return <CloudLightning {...props} className="text-sky-500" />;
      default: return <Zap {...props} />;
    }
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-slate-950 z-50 text-white overflow-hidden font-sans">
      <div className="p-6 flex items-center justify-between border-b border-slate-800 bg-slate-900/90 backdrop-blur-md z-10 shadow-lg">
        <div className="flex items-center gap-4">
            <button 
            onClick={onBack}
            className="p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
            <ArrowLeft size={24} />
            </button>
            <div>
                <h2 className="text-3xl font-black tracking-widest uppercase text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-indigo-400">
                    Archives
                </h2>
                <p className="text-xs text-slate-500 font-mono tracking-widest">CLASSIFIED DATA // CLEARANCE LEVEL 5</p>
            </div>
        </div>
        
        <div className="flex gap-1 p-1 bg-slate-950/50 rounded-lg border border-slate-800">
            <button 
                onClick={() => setTab('ENEMIES')}
                className={`px-6 py-2 rounded-md font-bold text-sm tracking-wider transition-all ${tab === 'ENEMIES' ? 'bg-sky-600 text-white shadow-lg shadow-sky-900/50' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
            >
                THREATS
            </button>
            <button 
                onClick={() => setTab('GRIMOIRE')}
                className={`px-6 py-2 rounded-md font-bold text-sm tracking-wider transition-all ${tab === 'GRIMOIRE' ? 'bg-fuchsia-600 text-white shadow-lg shadow-fuchsia-900/50' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
            >
                SYNERGIES
            </button>
            <button 
                onClick={() => setTab('STATUS')}
                className={`px-6 py-2 rounded-md font-bold text-sm tracking-wider transition-all ${tab === 'STATUS' ? 'bg-amber-600 text-white shadow-lg shadow-amber-900/50' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
            >
                STATUS EFFECTS
            </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 bg-[url('https://images.unsplash.com/photo-1462331940025-496dfbfc7564?q=80&w=2011&auto=format&fit=crop')] bg-cover bg-fixed bg-center">
        <div className="absolute inset-0 bg-slate-950/90 pointer-events-none" />
        
        <div className="relative z-10 max-w-7xl mx-auto">
            {tab === 'ENEMIES' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {Object.values(EnemyType).map((type) => {
                    const data = BESTIARY_DATA[type];
                    const kills = killCounts[type] || 0;
                    
                    return (
                    <div key={type} className="group relative flex bg-slate-900/80 backdrop-blur border border-slate-800 rounded-lg overflow-hidden hover:border-sky-500/50 transition-all duration-300 hover:shadow-[0_0_30px_rgba(14,165,233,0.15)]">
                        <div className="w-32 bg-slate-950 flex items-center justify-center border-r border-slate-800 group-hover:border-sky-500/30 transition-colors">
                            <div 
                                className="w-16 h-16 rounded-full shadow-[0_0_30px_currentColor] group-hover:scale-110 transition-transform duration-500"
                                style={{ backgroundColor: data.iconColor, color: data.iconColor }}
                            />
                        </div>
                        
                        <div className="p-6 flex-1">
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="text-2xl font-black text-white uppercase tracking-wider group-hover:text-sky-400 transition-colors">{data.name}</h3>
                            <div className="flex items-center gap-2 text-red-400 bg-red-950/30 px-3 py-1 rounded border border-red-900/50 text-xs font-mono">
                            <Skull size={12} />
                            <span>{kills} KILLS</span>
                            </div>
                        </div>
                        
                        <p className="text-slate-400 text-sm mb-4 leading-relaxed font-medium">{data.description}</p>
                        
                        <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                            <div className="bg-slate-950/50 p-2 rounded border border-slate-800">
                            <span className="text-slate-500 block mb-1">DURABILITY</span>
                            <span className="text-emerald-400 text-lg">{data.baseHp} HP</span>
                            </div>
                            <div className="bg-slate-950/50 p-2 rounded border border-slate-800">
                            <span className="text-slate-500 block mb-1">VELOCITY</span>
                            <span className="text-yellow-400 text-lg">{data.baseSpeed}</span>
                            </div>
                        </div>
                        </div>
                    </div>
                    );
                })}
                </div>
            )}

            {tab === 'STATUS' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {Object.entries(STATUS_EFFECT_DESCRIPTIONS).map(([effect, desc]) => (
                        <div key={effect} className="bg-slate-900/80 p-6 rounded-lg border border-slate-700 flex items-start gap-4">
                            <Activity className="text-amber-400 w-8 h-8 shrink-0" />
                            <div>
                                <h3 className="text-xl font-bold text-white mb-2">{effect}</h3>
                                <p className="text-slate-300">{desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {tab === 'GRIMOIRE' && (
                <div className="space-y-12 pb-20">
                    {/* TIER 2 FUSIONS */}
                    <div className="space-y-6">
                        <div className="bg-gradient-to-r from-amber-900/40 to-transparent border-l-4 border-amber-500 p-4">
                            <h3 className="text-2xl text-amber-400 font-black uppercase tracking-widest flex items-center gap-3">
                                <Link className="w-6 h-6" /> Tier 2: Fusions
                            </h3>
                            <p className="text-slate-400 text-sm mt-1">Combine two specific weapons at MAX Level. No Passive required.</p>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {FUSION_RECIPES.map((fusion, i) => {
                                const fusionDef = SPELL_DEFINITIONS[fusion.result];
                                const input1 = SPELL_DEFINITIONS[fusion.inputs[0]];
                                const input2 = SPELL_DEFINITIONS[fusion.inputs[1]];

                                return (
                                    <div key={i} className="bg-slate-900/60 border border-slate-700 rounded-xl p-6 flex flex-col gap-4 hover:border-amber-500/30 transition-colors">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-amber-950/30 rounded border border-amber-500/30">
                                                    {getIcon(fusionDef.icon)}
                                                </div>
                                                <h4 className="font-bold text-amber-100 text-lg uppercase">{fusionDef.name}</h4>
                                            </div>
                                        </div>
                                        
                                        <p className="text-sm text-slate-300 italic bg-black/20 p-3 rounded border border-white/5">
                                            {fusionDef.description}
                                        </p>

                                        <div className="flex items-center gap-2 text-xs font-mono text-slate-500 bg-slate-950 p-2 rounded">
                                            <span className="text-sky-400">{input1.name}</span>
                                            <span>+</span>
                                            <span className="text-sky-400">{input2.name}</span>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    {/* TIER 3 APEX */}
                    <div className="space-y-6">
                        <div className="bg-gradient-to-r from-fuchsia-900/40 to-transparent border-l-4 border-fuchsia-500 p-4">
                            <h3 className="text-2xl text-fuchsia-400 font-black uppercase tracking-widest flex items-center gap-3">
                                <Atom className="w-6 h-6" /> Tier 3: Apex Protocols
                            </h3>
                            <p className="text-slate-400 text-sm mt-1">Combine two Fusions + one MAX Level Passive to unlock ultimate power.</p>
                        </div>

                        <div className="grid grid-cols-1 gap-6">
                            {APEX_RECIPES.map((apex, i) => {
                                const apexDef = SPELL_DEFINITIONS[apex.result];
                                const fusion1 = FUSION_RECIPES.find(f => f.result === apex.inputs[0]);
                                const fusion2 = FUSION_RECIPES.find(f => f.result === apex.inputs[1]);

                                if (!fusion1 || !fusion2) return null;

                                return (
                                    <div key={i} className="relative bg-slate-900/80 border border-fuchsia-500/30 rounded-xl p-8 overflow-hidden">
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-fuchsia-500/5 blur-[80px] rounded-full pointer-events-none" />

                                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-6">
                                            <div className="flex items-center gap-4">
                                                <div className="p-3 bg-fuchsia-950/50 rounded-full border border-fuchsia-500/50 shadow-[0_0_15px_rgba(217,70,239,0.3)]">
                                                    {getIcon(apexDef.icon)}
                                                </div>
                                                <div>
                                                    <h3 className="text-2xl font-black text-fuchsia-400 uppercase tracking-widest">{apexDef.name}</h3>
                                                    <div className="text-xs text-fuchsia-300/60 font-mono mt-1"> ULTIMATE CONSTRUCT</div>
                                                </div>
                                            </div>
                                        </div>

                                        <p className="text-slate-200 font-medium leading-relaxed mb-6 border-l-2 border-fuchsia-500 pl-4">
                                            {apexDef.description}
                                        </p>

                                        <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
                                            <div className="px-3 py-1 bg-amber-950/30 border border-amber-500/30 text-amber-200 rounded">
                                                {SPELL_DEFINITIONS[fusion1.result].name}
                                            </div>
                                            <Plus size={14} className="text-slate-600" />
                                            <div className="px-3 py-1 bg-amber-950/30 border border-amber-500/30 text-amber-200 rounded">
                                                {SPELL_DEFINITIONS[fusion2.result].name}
                                            </div>
                                            <Plus size={14} className="text-slate-600" />
                                            <div className="px-3 py-1 bg-emerald-950/30 border border-emerald-500/30 text-emerald-200 rounded uppercase">
                                                {apex.passive}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};