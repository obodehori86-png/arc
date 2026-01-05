import React from 'react';
import { SpellType, UpgradeOption, Player, PassiveType, Artifact } from '../types';
import { PASSIVES_POOL, FUSION_RECIPES, APEX_RECIPES, SPELL_DEFINITIONS, MAX_SPELL_LEVEL } from '../constants';
import { Zap, Radio, Flame, CircleDot, CloudLightning, Ghost, Atom, BicepsFlexed, Timer, ArrowUpFromLine, Heart, Zap as Fast, Plus, Sparkles, Wind, Crosshair, Bomb, Shield, Infinity, Shuffle, Triangle, Link, Merge } from 'lucide-react';

interface Props {
  onSelect: (option: UpgradeOption) => void;
  currentSpells: Map<SpellType, any>;
  currentPassives: Map<PassiveType, number>;
  player: Player;
  inventory: Artifact[];
}

export const LevelUpModal: React.FC<Props> = ({ onSelect, currentSpells, currentPassives, player, inventory }) => {
  
  const getNextLevelStats = (type: SpellType, currentLevel: number) => {
      const nextLevel = currentLevel + 1;
      let text = "Damage +20%";
      if (nextLevel % 2 === 0) { text += ", Area +20%"; } 
      else { text += ", Cooldown -10%"; }
      return text;
  };

  const getIcon = (iconStr: string) => {
    const props = { className: "w-12 h-12" };
    switch(iconStr) {
      // Base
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

      // Tier 2
      case 'plasma': return <Flame {...props} className="text-blue-500 animate-pulse drop-shadow-[0_0_10px_rgba(59,130,246,0.8)]" />;
      case 'tesla': return <Zap {...props} className="text-yellow-300 animate-pulse drop-shadow-[0_0_10px_rgba(253,224,71,0.8)]" />;
      case 'void-storm': return <Wind {...props} className="text-purple-500 drop-shadow-[0_0_10px_rgba(168,85,247,0.8)]" />;
      case 'beam-ice': return <ArrowUpFromLine {...props} className="text-cyan-200 drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]" />;
      case 'holy': return <Atom {...props} className="text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.8)]" />;
      case 'bomb-fire': return <Bomb {...props} className="text-red-600 drop-shadow-[0_0_10px_rgba(220,38,38,0.8)]" />;
      case 'clap': return <CloudLightning {...props} className="text-sky-500 drop-shadow-[0_0_10px_rgba(14,165,233,0.8)]" />;

      // Tier 3
      case 'neutron': return <Atom {...props} className="text-blue-400 animate-spin-slow drop-shadow-[0_0_20px_rgba(96,165,250,1)]" />;
      case 'horizon': return <CircleDot {...props} className="text-black fill-white border-white animate-pulse drop-shadow-[0_0_20px_rgba(255,255,255,0.8)]" />;
      case 'judgment': return <Shield {...props} className="text-yellow-100 fill-amber-500 animate-bounce drop-shadow-[0_0_20px_rgba(251,191,36,1)]" />;

      // Passives
      case 'might': return <BicepsFlexed {...props} className="text-red-500" />;
      case 'haste': return <Fast {...props} className="text-yellow-300" />;
      case 'chant': return <Timer {...props} className="text-blue-300" />;
      case 'expansion': return <ArrowUpFromLine {...props} className="text-purple-300" />;
      case 'regen': return <Heart {...props} className="text-pink-500" />;
      case 'vitality': return <Heart {...props} className="text-green-500" />;
      case 'crit': return <Sparkles {...props} className="text-yellow-200" />;
      default: return <Zap {...props} />;
    }
  };

  const getSmallIcon = (name: string) => {
      const spellDef = Object.values(SPELL_DEFINITIONS).find(s => s.name === name);
      const passiveDef = PASSIVES_POOL.find(p => p.name === name);
      const iconStr = spellDef ? spellDef.icon : (passiveDef ? passiveDef.icon : 'bolt');
      
      const props = { size: 14 };
      switch(iconStr) {
          case 'bolt': return <Zap {...props} />;
          case 'fire': return <Flame {...props} />;
          case 'orbit': return <Radio {...props} />;
          case 'zone': return <CircleDot {...props} />;
          case 'thunder': return <CloudLightning {...props} />;
          case 'ghost': return <Ghost {...props} />;
          case 'wind': return <Wind {...props} />;
          case 'laser': return <Crosshair {...props} />;
          case 'mine': return <Bomb {...props} />;
          case 'shield': return <Shield {...props} />;
          case 'void': return <Infinity {...props} />;
          case 'snowflake': return <ArrowUpFromLine {...props} />;
          case 'might': return <BicepsFlexed {...props} />;
          case 'expansion': return <ArrowUpFromLine {...props} />;
          case 'crit': return <Sparkles {...props} />;
          default: return <Zap {...props} />;
      }
  }

  // Find synergies for the current card
  const getSynergyInfo = (option: UpgradeOption) => {
      // Logic for new/upgrade spells
      if (option.rarity === 'COMMON' || option.rarity === 'RARE') {
          // Check if this spell is part of a fusion
          const fusion = FUSION_RECIPES.find(r => r.inputs.includes(option.type as SpellType));
          if (fusion) {
              const partner = fusion.inputs.find(i => i !== option.type)!;
              // Only show synergy if we OWN the partner spell
              if (currentSpells.has(partner)) {
                 const result = SPELL_DEFINITIONS[fusion.result];
                 const partnerName = SPELL_DEFINITIONS[partner].name;
                 return { type: 'FUSION', partnerName: partnerName, resultName: result.name, icon: result.icon };
              }
          }
      }

      // Logic for Passives
      if (option.rarity === 'PASSIVE') {
          const apex = APEX_RECIPES.find(r => r.passive === option.type);
          if (apex) {
              // Check if we own at least ONE of the required fusions, or just hint generally
              const result = SPELL_DEFINITIONS[apex.result];
              return { type: 'APEX', partnerName: "2x Fusions", resultName: result.name, icon: result.icon };
          }
      }
      return null;
  };

  const options = React.useMemo(() => {
    const pool: UpgradeOption[] = [];
    
    // Check Fusions (Tier 2) - Logic: Both Inputs MAX Level + Not already fused
    FUSION_RECIPES.forEach(recipe => {
        const s1 = currentSpells.get(recipe.inputs[0]);
        const s2 = currentSpells.get(recipe.inputs[1]);
        
        if (s1 && s1.level >= MAX_SPELL_LEVEL && s2 && s2.level >= MAX_SPELL_LEVEL && !currentSpells.has(recipe.result)) {
            const def = SPELL_DEFINITIONS[recipe.result];
            pool.push({
                id: `fusion_${recipe.result}`,
                name: def.name,
                description: def.description, 
                type: recipe.result,
                icon: def.icon,
                rarity: 'FUSION',
                ingredients: [SPELL_DEFINITIONS[recipe.inputs[0]].name, SPELL_DEFINITIONS[recipe.inputs[1]].name]
            });
        }
    });

    // Check Apex (Tier 3) - Logic: Both Fusions Owned + Passive Level >= 1 + Not already Apex
    APEX_RECIPES.forEach(recipe => {
        const f1 = currentSpells.get(recipe.inputs[0]);
        const f2 = currentSpells.get(recipe.inputs[1]);
        const p = currentPassives.get(recipe.passive);

        if (f1 && f2 && p && p >= 1 && !currentSpells.has(recipe.result)) {
             const def = SPELL_DEFINITIONS[recipe.result];
             const passiveDef = PASSIVES_POOL.find(pass => pass.type === recipe.passive);
             pool.push({
                id: `apex_${recipe.result}`,
                name: def.name,
                description: def.description, 
                type: recipe.result,
                icon: def.icon,
                rarity: 'APEX',
                isEvolution: true,
                ingredients: [SPELL_DEFINITIONS[recipe.inputs[0]].name, SPELL_DEFINITIONS[recipe.inputs[1]].name, passiveDef?.name || recipe.passive]
             });
        }
    });

    // Helper to check if a spell is consumed
    const isSpellConsumed = (type: SpellType) => {
        for (const [key, _] of currentSpells) {
            const recipe = FUSION_RECIPES.find(r => r.result === key);
            if (recipe && recipe.inputs.includes(type)) return true;
        }
        return false;
    };

    // Standard Upgrades
    Object.keys(SPELL_DEFINITIONS).forEach(key => {
        const type = key as SpellType;
        const def = SPELL_DEFINITIONS[type];
        if (def.tier !== 1) return;
        if (isSpellConsumed(type)) return;

        const current = currentSpells.get(type);
        if (current) {
            if (current.level < MAX_SPELL_LEVEL) {
                pool.push({
                    id: `upgrade_${type}`,
                    name: def.name,
                    description: def.description,
                    type: type,
                    icon: def.icon,
                    rarity: 'COMMON',
                    level: current.level + 1
                });
            }
        } else {
            // New Spells (RARE)
            pool.push({
                id: `new_${type}`,
                name: def.name,
                description: def.description,
                type: type,
                icon: def.icon,
                rarity: 'RARE' 
            });
        }
    });
    
    // Passives
    PASSIVES_POOL.forEach(p => {
        const type = p.type as PassiveType;
        const level = currentPassives.get(type) || 0;
        if (level < 5) { 
             pool.push({
                id: `passive_${p.type}`,
                name: p.name!,
                description: p.description!,
                type: p.type as PassiveType,
                icon: p.icon!,
                rarity: 'PASSIVE',
                level: level + 1
             });
        }
    });

    // Fallback Heal
    if (pool.length < 3) {
        pool.push({
            id: 'consumable_heal',
            name: 'System Repair',
            description: 'Restore 100% HP & Data.',
            type: 'CONSUMABLE',
            icon: 'regen',
            rarity: 'CONSUMABLE'
        });
    }

    const shuffled = pool.sort(() => 0.5 - Math.random());
    const apex = shuffled.filter(s => s.rarity === 'APEX');
    const fusion = shuffled.filter(s => s.rarity === 'FUSION');
    const others = shuffled.filter(s => s.rarity !== 'FUSION' && s.rarity !== 'APEX');
    
    return [...apex, ...fusion, ...others].slice(0, 3);
  }, [currentSpells, currentPassives, inventory]);

  const getCardStyle = (rarity: string) => {
      switch(rarity) {
          case 'APEX': return 'border-fuchsia-500 bg-gradient-to-b from-slate-900 via-fuchsia-950/20 to-slate-900 shadow-[0_0_50px_rgba(217,70,239,0.3)] z-10';
          case 'FUSION': return 'border-amber-500 bg-gradient-to-b from-slate-900 via-amber-950/20 to-slate-900 shadow-[0_0_30px_rgba(245,158,11,0.3)]';
          case 'PASSIVE': return 'border-emerald-500/50 bg-slate-900/90';
          case 'RARE': return 'border-sky-500 bg-slate-900/90';
          case 'CONSUMABLE': return 'border-white/30 bg-slate-900/80';
          default: return 'border-slate-700 bg-slate-900/80';
      }
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/90 z-40 backdrop-blur-xl">
      <div className="max-w-7xl w-full p-8">
        <h2 className="text-6xl font-black text-center text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-400 mb-2 tracking-tighter uppercase drop-shadow-[0_0_30px_rgba(255,255,255,0.2)]">
            System Upgrade
        </h2>
        <p className="text-center text-sky-400/60 mb-12 font-mono tracking-widest text-sm">SELECT AUGMENTATION PROTOCOL</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {options.map((option, idx) => {
            const synergy = getSynergyInfo(option);

            return (
              <button
                key={option.id + idx}
                onClick={() => onSelect(option)}
                className={`
                  relative group flex flex-col p-1 rounded-lg transition-all duration-300 transform hover:-translate-y-2 hover:scale-[1.02]
                  ${getCardStyle(option.rarity)} min-h-[500px]
                `}
              >
                {/* Inner Card Content */}
                <div className="flex-1 flex flex-col items-center bg-slate-950/50 w-full h-full rounded p-6 overflow-hidden relative">
                    {/* Hover Glow */}
                    <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                    {/* Icon Container */}
                    <div className="mt-8 mb-8 relative">
                        <div className={`p-8 rounded-full bg-slate-900 shadow-[inset_0_0_20px_rgba(0,0,0,1)] border border-white/10 group-hover:scale-110 transition-transform duration-500 ring-1 ring-white/5`}>
                            {getIcon(option.icon)}
                        </div>
                        {option.level && (
                            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-600 px-3 py-1 rounded text-xs font-bold font-mono text-white">
                                LVL {option.level}
                            </div>
                        )}
                    </div>
                    
                    {/* Name & Rarity */}
                    <h3 className={`text-2xl font-black uppercase tracking-wide text-white mb-2 text-center drop-shadow-md px-2 leading-tight`}>
                        {option.name}
                    </h3>
                    <div className="mb-6">
                         <span className={`text-[10px] font-bold px-3 py-1 rounded-sm uppercase tracking-[0.2em] border 
                            ${option.rarity === 'APEX' ? 'bg-fuchsia-950 text-fuchsia-400 border-fuchsia-800' : 
                              option.rarity === 'FUSION' ? 'bg-amber-950 text-amber-400 border-amber-800' :
                              'bg-slate-800 text-slate-400 border-slate-700'}`}>
                            {option.rarity}
                         </span>
                    </div>

                    {/* Description Box */}
                    <div className="w-full bg-slate-900/80 p-4 rounded border border-white/5 text-center backdrop-blur-sm mb-4">
                        <p className="text-sm text-slate-200 leading-relaxed font-medium">{option.description}</p>
                        
                        {/* Stats Delta for Common Upgrades */}
                        {option.rarity === 'COMMON' && option.type && (
                            <div className="mt-2 pt-2 border-t border-white/10 text-xs font-mono text-emerald-400">
                                {getNextLevelStats(option.type as SpellType, (option.level || 2) - 1)}
                            </div>
                        )}
                    </div>

                    {/* SYNERGY HINT - High Visibility */}
                    {synergy && (
                        <div className="mt-auto w-full bg-indigo-900/40 rounded-lg p-3 border border-indigo-500/50 flex flex-col gap-2 relative overflow-hidden animate-pulse">
                            <div className="absolute inset-0 bg-indigo-500/10 pointer-events-none" />
                            <div className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest text-indigo-300 z-10">
                                <Merge size={14} className="text-indigo-400" />
                                <span>SYNERGY AVAILABLE</span>
                            </div>
                            <div className="flex items-center justify-between text-xs z-10">
                                <span className="text-slate-300">Combines with: <span className="text-white font-bold border-b border-indigo-500">{synergy.partnerName}</span></span>
                            </div>
                            <div className="text-center text-amber-400 font-mono text-sm font-bold z-10 flex items-center justify-center gap-2 mt-1">
                                <span>↳ CREATES: {synergy.resultName}</span>
                            </div>
                        </div>
                    )}
                   
                   {/* Recipe Ingredients for Fusion/Apex (WITH ICONS) */}
                   {option.ingredients && (
                       <div className="mt-auto w-full pt-4 border-t border-white/10 flex flex-col gap-3">
                           <div className="text-[10px] uppercase text-slate-500 font-bold tracking-widest text-center">Required Protocols</div>
                           <div className="flex justify-center items-center gap-2 text-xs font-mono flex-wrap">
                               {option.ingredients.map((ing, i) => (
                                   <React.Fragment key={i}>
                                       {i > 0 && (
                                            option.rarity === 'APEX' && i === 2
                                            ? <Plus size={10} className="text-fuchsia-500" /> 
                                            : <Plus size={10} className="text-amber-500" />
                                       )}
                                       <span className={`px-2 py-1 rounded bg-black/40 border flex items-center gap-2 
                                            ${option.rarity === 'APEX' && i === 2 ? 'border-emerald-900 text-emerald-200' : 
                                              option.rarity === 'APEX' ? 'border-amber-900 text-amber-200' :
                                              'border-slate-700 text-slate-300'}`}>
                                           {getSmallIcon(ing)}
                                           {ing}
                                       </span>
                                   </React.Fragment>
                               ))}
                           </div>
                       </div>
                   )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};