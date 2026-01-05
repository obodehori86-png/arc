import React, { useState } from 'react';
import { Player, SpellType, Artifact } from '../types';
import { Gem, Star, Clock, Move, Magnet, Pause, Zap, Flame, Radio, CircleDot, CloudLightning, Ghost, Wind, Snowflake, Orbit, Crosshair, Bomb, Shield, Book } from 'lucide-react';
import { SPELL_DEFINITIONS } from '../constants';

interface Props {
  player: Player;
  time: number;
  artifacts: Artifact[];
  spells: Map<SpellType, any>;
  onPause: () => void;
  onOpenBestiary: () => void;
  boss?: { name: string, hp: number, maxHp: number } | null;
}

export const Hud: React.FC<Props> = ({ player, time, artifacts, spells, onPause, onOpenBestiary, boss }) => {
  const [hoveredArtifactName, setHoveredArtifactName] = useState<string | null>(null);
  const [hoveredSpellType, setHoveredSpellType] = useState<SpellType | null>(null);

  const hpPercentage = (player.hp / player.maxHp) * 100;
  const xpPercentage = (player.xp / player.maxXp) * 100;
  const dashPercentage = 100 - (player.dashCooldown / player.maxDashCooldown) * 100;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getArtifactIcon = (icon: string) => {
    const props = { size: 14, className: "text-white" };
    switch(icon) {
      case 'ruby': return <Gem {...props} className="text-red-500" />;
      case 'uranium': return <Star {...props} className="text-emerald-400" />;
      case 'watch': return <Clock {...props} className="text-amber-300" />;
      case 'broom': return <Move {...props} className="text-sky-300" />;
      case 'magnet': return <Magnet {...props} className="text-slate-300" />;
      case 'core': return <Gem {...props} className="text-fuchsia-500" />;
      case 'heart': return <Star {...props} className="text-rose-500" />;
      default: return <Star {...props} />;
    }
  };

  const getSpellIcon = (type: SpellType) => {
    switch(type) {
        case SpellType.MAGIC_BOLT: return <Zap size={18} />;
        case SpellType.FIREBALL: return <Flame size={18} />;
        case SpellType.SATELLITE: return <Radio size={18} />;
        case SpellType.ELECTRIC_ZONE: return <CircleDot size={18} />;
        case SpellType.THUNDERSTORM: return <CloudLightning size={18} />;
        case SpellType.SPIRIT: return <Ghost size={18} />;
        case SpellType.FROST_NOVA: return <Snowflake size={18} />;
        case SpellType.VOID_RIFT: return <Orbit size={18} />;
        case SpellType.CYCLONE: return <Wind size={18} />;
        case SpellType.LASER: return <Crosshair size={18} />;
        case SpellType.MINES: return <Bomb size={18} />;
        case SpellType.AURA: return <Shield size={18} />;
        default: return <Zap size={18} />;
    }
  }

  const artifactCounts = artifacts.reduce((acc, art) => {
      acc[art.name] = (acc[art.name] || 0) + 1;
      return acc;
  }, {} as Record<string, number>);

  const uniqueArtifacts = Array.from(new Set(artifacts.map(a => a.id)))
    .map(id => artifacts.find(a => a.id === id)!);

  const hoveredArtifact = uniqueArtifacts.find(a => a.name === hoveredArtifactName);
  const hoveredCount = hoveredArtifact ? artifactCounts[hoveredArtifact.name] : 0;

  const hoveredSpell = hoveredSpellType ? spells.get(hoveredSpellType) : null;
  const hoveredSpellDef = hoveredSpellType ? SPELL_DEFINITIONS[hoveredSpellType] : null;

  return (
    <div className="absolute inset-0 pointer-events-none p-6 flex flex-col justify-between">
      {/* Boss Bar */}
      {boss && (
        <div className="absolute top-24 left-1/2 transform -translate-x-1/2 w-[600px] z-10 pointer-events-auto">
            <div className="flex justify-between text-red-500 font-black tracking-[0.2em] uppercase mb-2 text-sm drop-shadow-[0_0_5px_rgba(239,68,68,0.8)]">
                <span>{boss.name}</span>
                <span>{(boss.hp / boss.maxHp * 100).toFixed(0)}%</span>
            </div>
            <div className="h-6 w-full bg-slate-950/80 border border-red-900/50 backdrop-blur relative skew-x-[-10deg] overflow-hidden">
                <div 
                    className="h-full bg-gradient-to-r from-red-900 via-red-600 to-red-500 transition-all duration-200"
                    style={{ width: `${Math.max(0, boss.hp / boss.maxHp * 100)}%` }}
                />
            </div>
        </div>
      )}

      {/* Top Section */}
      <div className="w-full flex justify-between items-start">
        {/* Player Stats */}
        <div className="flex flex-col gap-4 pointer-events-auto relative">
          <div className="flex flex-col w-72">
            <div className="flex justify-between text-xs text-sky-200 font-bold mb-1 tracking-widest">
              <span>VITALITY</span>
              <span className="font-mono">{Math.ceil(player.hp)} / {Math.ceil(player.maxHp)}</span>
            </div>
            <div className="h-5 w-full bg-slate-900/90 border border-slate-700 relative skew-x-[-10deg] overflow-hidden shadow-[0_0_10px_rgba(0,0,0,0.5)]">
              <div 
                className="h-full bg-gradient-to-r from-rose-900 via-rose-600 to-rose-400 transition-all duration-200"
                style={{ width: `${Math.max(0, hpPercentage)}%` }}
              />
            </div>
          </div>

          {/* Dash */}
          <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-slate-900 border border-sky-900 flex items-center justify-center skew-x-[-10deg]">
                   <Wind size={14} className={player.dashCooldown <= 0 ? "text-sky-400 drop-shadow-[0_0_5px_rgba(56,189,248,0.8)]" : "text-slate-600"} />
              </div>
              <div className="h-2 w-32 bg-slate-900 border border-slate-800 skew-x-[-10deg] overflow-hidden">
                  <div 
                     className="h-full bg-sky-500 shadow-[0_0_10px_rgba(56,189,248,0.5)] transition-all duration-100"
                     style={{ width: `${Math.max(0, dashPercentage)}%` }}
                  />
              </div>
          </div>
          
          {/* Artifacts */}
          <div className="flex gap-2 flex-wrap w-72">
            {uniqueArtifacts.map((art, i) => {
                const count = artifactCounts[art.name];
                let borderColor = 'border-slate-700';
                if (art.rarity === 'LEGENDARY') borderColor = 'border-amber-500/50';
                if (art.rarity === 'MYTHIC') borderColor = 'border-fuchsia-500/50';

                return (
                    <div 
                        key={i} 
                        className={`w-8 h-8 bg-slate-900/80 backdrop-blur-sm border ${borderColor} flex items-center justify-center cursor-help relative group hover:border-sky-400 transition-all hover:scale-110`} 
                        onMouseEnter={() => setHoveredArtifactName(art.name)}
                        onMouseLeave={() => setHoveredArtifactName(null)}
                    >
                        {getArtifactIcon(art.icon)}
                        {count > 1 && <span className="absolute -bottom-2 -right-2 bg-slate-950 text-white text-[10px] px-1 border border-slate-700 font-mono shadow-sm">{count}</span>}
                    </div>
                )
            })}
          </div>

          {/* Artifact Tooltip */}
          {hoveredArtifact && (
              <div className="absolute top-full mt-4 left-0 w-72 glass-panel p-4 text-xs z-50 animate-in fade-in slide-in-from-top-2 rounded-none border-l-4 border-l-amber-500">
                  <div className="flex justify-between items-start mb-2 border-b border-slate-700/50 pb-2">
                      <div className="font-bold text-amber-400 text-sm uppercase tracking-wider">{hoveredArtifact.name}</div>
                      {hoveredArtifact.maxStacks > 0 && (
                          <span className={`text-[10px] font-mono ${hoveredCount >= hoveredArtifact.maxStacks ? 'text-red-400' : 'text-slate-400'}`}>
                              [{hoveredCount}/{hoveredArtifact.maxStacks}]
                          </span>
                      )}
                  </div>
                  <div className="text-slate-300 mb-3 italic leading-relaxed">{hoveredArtifact.description}</div>
                  
                  <div className="space-y-1 font-mono bg-black/20 p-2 rounded border border-white/5">
                      <div className="text-sky-500/70 text-[10px] uppercase tracking-wider mb-1">Total System Output</div>
                      {hoveredArtifact.stats.damage && <div className="flex justify-between text-emerald-400"><span>DMG OUTPUT</span><span>+{(hoveredArtifact.stats.damage * hoveredCount * 100).toFixed(0)}%</span></div>}
                      {hoveredArtifact.stats.area && <div className="flex justify-between text-emerald-400"><span>AOE RADIUS</span><span>+{(hoveredArtifact.stats.area * hoveredCount * 100).toFixed(0)}%</span></div>}
                      {hoveredArtifact.stats.speed && <div className="flex justify-between text-sky-400"><span>VELOCITY</span><span>+{(hoveredArtifact.stats.speed * hoveredCount * 100).toFixed(0)}%</span></div>}
                      {hoveredArtifact.stats.cooldown && <div className="flex justify-between text-sky-400"><span>CYCLE TIME</span><span>-{(hoveredArtifact.stats.cooldown * hoveredCount * 100).toFixed(0)}%</span></div>}
                      {hoveredArtifact.stats.maxHp && <div className="flex justify-between text-rose-400"><span>HULL INTEGRITY</span><span>+{hoveredArtifact.stats.maxHp * hoveredCount}</span></div>}
                      {hoveredArtifact.stats.regen && <div className="flex justify-between text-rose-400"><span>REPAIR RATE</span><span>+{hoveredArtifact.stats.regen * hoveredCount}/s</span></div>}
                      {hoveredArtifact.stats.critChance && <div className="flex justify-between text-amber-400"><span>CRIT PROB</span><span>+{(hoveredArtifact.stats.critChance * hoveredCount * 100).toFixed(0)}%</span></div>}
                      {hoveredArtifact.stats.critDamage && <div className="flex justify-between text-amber-400"><span>CRIT AMP</span><span>+{(hoveredArtifact.stats.critDamage * hoveredCount * 100).toFixed(0)}%</span></div>}
                  </div>
              </div>
          )}
        </div>

        {/* Timer */}
        <div className="text-5xl font-black text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.3)] tracking-widest font-mono absolute left-1/2 transform -translate-x-1/2 top-6">
          {formatTime(time)}
        </div>
        
        {/* Right Info */}
        <div className="flex flex-col items-end gap-2 pointer-events-auto">
          <div className="flex items-center gap-6">
             <div className="flex flex-col items-end">
                <div className="text-sky-400 font-bold text-2xl tracking-widest drop-shadow-[0_0_8px_rgba(56,189,248,0.5)]">LV. {player.level}</div>
                <div className="text-xs text-emerald-400 font-mono tracking-wider">{Math.floor(player.xp)} / {player.maxXp} XP</div>
             </div>
             
             {/* RECIPE BOOK BUTTON */}
             <button 
                onClick={onOpenBestiary}
                className="p-3 bg-fuchsia-900/30 border border-fuchsia-800 hover:border-fuchsia-400 text-fuchsia-300 hover:text-white transition-all hover:shadow-[0_0_15px_rgba(217,70,239,0.3)]"
                title="Open Protocol Tree"
             >
                 <Book size={20} />
             </button>

             <button 
               onClick={onPause}
               className="p-3 bg-slate-900 border border-slate-700 hover:border-white text-white transition-all hover:shadow-[0_0_15px_rgba(255,255,255,0.2)]"
             >
               <Pause size={20} />
             </button>
          </div>

          <div className="w-64 h-3 bg-slate-900 border border-emerald-900/50 skew-x-[10deg] overflow-hidden relative">
             <div 
                className="h-full bg-gradient-to-l from-emerald-400 to-emerald-700 shadow-[0_0_15px_rgba(52,211,153,0.5)] transition-all duration-200"
                style={{ width: `${Math.min(100, xpPercentage)}%` }}
              />
          </div>
        </div>
      </div>

      {/* Spells */}
      <div className="self-center flex gap-4 pointer-events-auto items-end pb-4 relative">
          {/* Spell Tooltip */}
          {hoveredSpell && hoveredSpellDef && (
              <div className="absolute bottom-20 left-1/2 -translate-x-1/2 w-64 glass-panel p-4 text-xs z-50 animate-in fade-in slide-in-from-bottom-2 rounded-none border-t-4 border-t-sky-500">
                  <div className="flex justify-between items-center mb-2 border-b border-slate-700/50 pb-2">
                      <div className="font-bold text-sky-400 text-sm uppercase tracking-wider">{hoveredSpellDef.name}</div>
                      <div className="text-[10px] bg-slate-900 px-1.5 py-0.5 rounded text-white border border-slate-700">LVL {hoveredSpell.level}</div>
                  </div>
                  <div className="text-slate-300 mb-3 italic">{hoveredSpellDef.description}</div>
                  <div className="grid grid-cols-2 gap-2 font-mono bg-black/20 p-2 rounded border border-white/5">
                      <div className="text-slate-400">DAMAGE</div>
                      <div className="text-emerald-400 text-right font-bold">{Math.floor(hoveredSpell.damage * player.damageMultiplier)}</div>
                      <div className="text-slate-400">COOLDOWN</div>
                      <div className="text-sky-400 text-right font-bold">{(hoveredSpell.cooldown * player.cooldownMultiplier).toFixed(1)}s</div>
                  </div>
              </div>
          )}

          {Array.from(spells.entries()).map(([type, stats]) => {
              const cooldownPct = (stats.currentCooldown / (stats.cooldown * player.cooldownMultiplier)) * 100;
              const isReady = stats.currentCooldown <= 0;
              
              return (
                  <div 
                    key={type} 
                    className={`relative w-14 h-14 bg-slate-900/90 border-2 ${stats.isEvolved ? 'border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]' : 'border-slate-700'} flex items-center justify-center overflow-hidden group cursor-help transition-all hover:-translate-y-2`}
                    onMouseEnter={() => setHoveredSpellType(type)}
                    onMouseLeave={() => setHoveredSpellType(null)}
                  >
                      <div className={`text-white z-10 ${!isReady ? 'opacity-30' : 'opacity-100 group-hover:scale-110 transition-transform'}`}>
                          {getSpellIcon(type)}
                      </div>
                      {!isReady && type !== SpellType.ELECTRIC_ZONE && type !== SpellType.AURA && (
                          <div 
                            className="absolute inset-0 bg-slate-950/90 origin-bottom transition-all duration-100"
                            style={{ height: `${Math.min(100, Math.max(0, cooldownPct))}%` }}
                          />
                      )}
                      <div className="absolute top-0 right-0 text-[10px] bg-slate-950 px-1.5 py-0.5 text-sky-400 font-mono font-bold">
                          {stats.level}
                      </div>
                  </div>
              )
          })}
      </div>
    </div>
  );
};