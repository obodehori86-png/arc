import { PlayerClass, SpellType, EnemyType, Artifact, BestiaryEntry, PassiveType, UpgradeOption } from "./types";

export const CANVAS_WIDTH = window.innerWidth;
export const CANVAS_HEIGHT = window.innerHeight;
export const MAP_SIZE = 4000; 

export const COLORS = {
  background: '#020617',
  grid: '#1e293b', 
  player: '#f8fafc', 
  playerGlow: '#38bdf8',
  
  // Enemy Colors (Biological/Infected Theme)
  enemyBasic: '#475569', 
  enemyFast: '#dc2626', 
  enemyTank: '#334155', 
  enemyElite: '#9333ea', 
  enemyBoss: '#be123c', 
  bossGlow: '#f43f5e',

  statusBurn: '#f97316',
  statusSlow: '#3b82f6',
  statusShock: '#facc15',
  statusFreeze: '#67e8f9',
  statusBleed: '#ef4444',

  xpGem: '#34d399', 
  chest: '#f59e0b', 
  chestMythic: '#d946ef', 
  chestUnlock: '#fbbf24',

  // Spells - High Contrast Palette for "2D" look
  projectile: '#60a5fa', // Magic Bolt (Blue Energy)
  satellite: '#d8b4fe', // Satellite (Light Purple)
  electric: '#fcd34d', // Electric Zone (Amber)
  fireball: '#fb923c', // Fireball (Orange)
  thunderstorm: '#22d3ee', // Thunderstorm (Cyan)
  spirit: '#4ade80', // Spirit (Spectral Neon Green)
  frostNova: '#a5f3fc', // Frost Nova (Pale Blue)
  voidRift: '#a855f7', // Void Rift (Purple)
  cyclone: '#e2e8f0', // Cyclone (White/Grey)
  laser: '#f87171', // Laser (Soft Red)
  mine: '#fdba74', // Mine (Light Orange)
  aura: '#fef08a', // Aura (Pale Yellow)
  
  // Tier 2 Fusions
  plasmaFlare: '#60a5fa', // Plasma (Blue Fire)
  teslaCoil: '#fde047', // Tesla (Bright Yellow)
  voidStorm: '#7e22ce', // Void Storm (Deep Violet)
  frostBeam: '#06b6d4', // Frost Beam (Cyan Laser)
  holyWrath: '#fbbf24', // Holy Wrath (Golden Orange)
  infernoBomb: '#dc2626', // Inferno (Deep Red)
  thunderClap: '#38bdf8', // Thunder Clap (Sky Blue)

  // Tier 3 Apex
  neutronStar: '#2563eb', // Neutron Star (Deep Blue)
  eventHorizon: '#020617', // Event Horizon (Abyssal Black)
  judgmentDay: '#ffffff', // Judgment Day (Pure White)

  damageNumber: '#ffffff',
  critNumber: '#fbbf24',
  warning: '#ef4444',
  arenaBarrier: 'rgba(239, 68, 68, 0.15)'
};

export const INITIAL_PLAYER_STATS = {
  hp: 100, maxHp: 100, regen: 0.5, xp: 0, maxXp: 20, level: 1, speed: 4.5, pickupRange: 140, radius: 12,
  damageMultiplier: 1.0, areaMultiplier: 1.0, cooldownMultiplier: 1.0, speedMultiplier: 1.0,
  critChance: 0.05, critDamage: 1.5, classId: 'none', killCount: 0, dashCooldown: 0, maxDashCooldown: 2.0, isDashing: false, facingAngle: 0
};

export const CLASSES: PlayerClass[] = [
  { id: 'archaeologist', name: 'Archaeologist', description: 'Specializes in recovering lost technology. Starts with increased Pickup Range and XP Gain.', startingSpell: SpellType.MAGIC_BOLT, stats: { pickupRange: 250, maxXp: 15 }, icon: 'compass' },
  { id: 'pyromancer', name: 'Pyromancer', description: 'Master of destructive fire magic. Starts with +25% Area of Effect and increased base Damage.', startingSpell: SpellType.FIREBALL, stats: { areaMultiplier: 1.25, damageMultiplier: 1.15 }, icon: 'fire' },
  { id: 'astronomer', name: 'Astronomer', description: 'Studies the celestial bodies. Spells cycle significantly faster (-20% Cooldown).', startingSpell: SpellType.SATELLITE, stats: { cooldownMultiplier: 0.8 }, icon: 'star' },
  { id: 'conduit', name: 'Conduit', description: 'A living vessel for electrical energy. Has a massive +50% Area of Effect bonus.', startingSpell: SpellType.ELECTRIC_ZONE, stats: { areaMultiplier: 1.5 }, icon: 'zap' },
  { id: 'stormcaller', name: 'Stormcaller', description: 'Commands the skies. High Critical Hit chance (+20%) for devastating strikes.', startingSpell: SpellType.THUNDERSTORM, stats: { critChance: 0.25 }, icon: 'cloud' },
  { id: 'warlock', name: 'Warlock', description: 'Summons spirits to do their bidding. Starts with +30 Max HP for sustainability.', startingSpell: SpellType.SPIRIT, stats: { maxHp: 130 }, icon: 'ghost' },
  { id: 'cryomancer', name: 'Cryomancer', description: 'Freezes enemies in their tracks. Highly mobile (+15% Speed).', startingSpell: SpellType.FROST_NOVA, stats: { speedMultiplier: 1.15 }, icon: 'snowflake' },
  { id: 'voidwalker', name: 'Voidwalker', description: 'Harnesses the power of the Void. Deals massive Damage (+30%) but is fragile.', startingSpell: SpellType.VOID_RIFT, stats: { damageMultiplier: 1.3 }, icon: 'orbit' },
  { id: 'blademaster', name: 'Blademaster', description: 'A warrior of wind and steel. Very agile (+20% Speed).', startingSpell: SpellType.CYCLONE, stats: { speedMultiplier: 1.2 }, icon: 'sword' },
  { id: 'trooper', name: 'Trooper', description: 'Heavy weapons specialist. Tanky (+100 HP) but moves slower (-15% Speed).', startingSpell: SpellType.LASER, stats: { speedMultiplier: 0.85, maxHp: 200 }, icon: 'crosshair' },
  { id: 'engineer', name: 'Engineer', description: 'Tactical genius. Deploys traps faster (-15% Cooldown).', startingSpell: SpellType.MINES, stats: { cooldownMultiplier: 0.85 }, icon: 'wrench' },
  { id: 'cleric', name: 'Cleric', description: 'Healer class. incredible Health Regeneration (+3 HP/sec).', startingSpell: SpellType.AURA, stats: { regen: 3.0 }, icon: 'shield' }
];

export const FUSION_RECIPES: { inputs: [SpellType, SpellType], result: SpellType }[] = [
  { inputs: [SpellType.MAGIC_BOLT, SpellType.FIREBALL], result: SpellType.PLASMA_FLARE },
  { inputs: [SpellType.ELECTRIC_ZONE, SpellType.SATELLITE], result: SpellType.TESLA_COIL },
  { inputs: [SpellType.CYCLONE, SpellType.VOID_RIFT], result: SpellType.VOID_STORM },
  { inputs: [SpellType.LASER, SpellType.FROST_NOVA], result: SpellType.FROST_BEAM },
  { inputs: [SpellType.AURA, SpellType.SPIRIT], result: SpellType.HOLY_WRATH },
  { inputs: [SpellType.MINES, SpellType.FIREBALL], result: SpellType.INFERNO_BOMB },
  { inputs: [SpellType.THUNDERSTORM, SpellType.MAGIC_BOLT], result: SpellType.THUNDER_CLAP }
];

export const APEX_RECIPES: { inputs: [SpellType, SpellType], passive: PassiveType, result: SpellType }[] = [
  { inputs: [SpellType.PLASMA_FLARE, SpellType.TESLA_COIL], passive: PassiveType.MIGHT, result: SpellType.NEUTRON_STAR },
  { inputs: [SpellType.VOID_STORM, SpellType.FROST_BEAM], passive: PassiveType.EXPANSION, result: SpellType.EVENT_HORIZON },
  { inputs: [SpellType.HOLY_WRATH, SpellType.INFERNO_BOMB], passive: PassiveType.FATAL_STRIKE, result: SpellType.JUDGMENT_DAY }
];

export const SPELL_DEFINITIONS: Record<string, { name: string, description: string, icon: string, tier: number }> = {
  // Tier 1
  [SpellType.MAGIC_BOLT]: { name: 'Magic Bolt', description: 'Fires a rapid stream of arcane energy shards. Auto-targets nearest enemies.', icon: 'bolt', tier: 1 },
  [SpellType.FIREBALL]: { name: 'Fireball', description: 'Launches a condensed magma sphere that detonates on impact, dealing massive Area Damage.', icon: 'fire', tier: 1 },
  [SpellType.SATELLITE]: { name: 'Satellite', description: 'Summons an orbital drone that circles you, dealing contact damage. Good for keeping enemies at bay.', icon: 'orbit', tier: 1 },
  [SpellType.ELECTRIC_ZONE]: { name: 'Electric Zone', description: 'Creates a high-voltage static field around you that continuously shocks nearby enemies. Great for crowd control.', icon: 'zone', tier: 1 },
  [SpellType.THUNDERSTORM]: { name: 'Thunderstorm', description: 'Calls down random lightning strikes from the sky to obliterate targets. Hits hard but acts randomly.', icon: 'thunder', tier: 1 },
  [SpellType.SPIRIT]: { name: 'Spirit', description: 'Manifests a sentient wisp that autonomously seeks out and pierces nearby threats.', icon: 'ghost', tier: 1 },
  [SpellType.FROST_NOVA]: { name: 'Frost Nova', description: 'Releases a blast of absolute zero, freezing enemies in place for a short duration. Essential for survival.', icon: 'snowflake', tier: 1 },
  [SpellType.VOID_RIFT]: { name: 'Void Rift', description: 'Tears open a localized black hole. It pulls enemies towards its center with immense gravity and crushes them.', icon: 'void', tier: 1 },
  [SpellType.CYCLONE]: { name: 'Cyclone', description: 'Summons a massive tornado that wanders the battlefield, growing in size and flinging enemies away.', icon: 'wind', tier: 1 },
  [SpellType.LASER]: { name: 'Laser Lance', description: 'Fires a high-intensity piercing beam that targets the strongest nearby enemy.', icon: 'laser', tier: 1 },
  [SpellType.MINES]: { name: 'Proximity Mine', description: 'Deploys explosive traps that detonate when enemies step on them. High damage per hit.', icon: 'mine', tier: 1 },
  [SpellType.AURA]: { name: 'Divine Aura', description: 'A protective ring of holy light that burns enemies who get too close. Scales with Area.', icon: 'shield', tier: 1 },

  // Tier 2
  [SpellType.PLASMA_FLARE]: { name: 'Plasma Flare', description: 'FUSION [Magic Bolt + Fireball]: Fires superheated plasma rounds that pierce enemies and explode, leaving burning pools.', icon: 'plasma', tier: 2 },
  [SpellType.TESLA_COIL]: { name: 'Tesla Coil', description: 'FUSION [Electric Zone + Satellite]: A high-voltage ring that arcs chain lightning to nearby foes, frying entire groups.', icon: 'tesla', tier: 2 },
  [SpellType.VOID_STORM]: { name: 'Void Storm', description: 'FUSION [Cyclone + Void Rift]: A moving singularity that sucks enemies in while shredding them with orbital debris.', icon: 'void-storm', tier: 2 },
  [SpellType.FROST_BEAM]: { name: 'Frost Beam', description: 'FUSION [Laser + Frost Nova]: A continuous cryo-beam that freezes and shatters everything in its path.', icon: 'beam-ice', tier: 2 },
  [SpellType.HOLY_WRATH]: { name: 'Holy Wrath', description: 'FUSION [Aura + Spirit]: Vengeful spirits orbit you, seeking out enemies to purge with holy fire.', icon: 'holy', tier: 2 },
  [SpellType.INFERNO_BOMB]: { name: 'Inferno Bomb', description: 'FUSION [Mines + Fireball]: Deploys cluster bombs that cover a massive area in napalm.', icon: 'bomb-fire', tier: 2 },
  [SpellType.THUNDER_CLAP]: { name: 'Thunder Clap', description: 'FUSION [Thunderstorm + Magic Bolt]: Sonic shockwaves ripple out, stunning and damaging all enemies.', icon: 'clap', tier: 2 },

  // Tier 3
  [SpellType.NEUTRON_STAR]: { name: 'Neutron Star', description: 'APEX [Plasma + Tesla + Might]: Collapses a star, creating a gravity well that explodes with supernova force.', icon: 'neutron', tier: 3 },
  [SpellType.EVENT_HORIZON]: { name: 'Event Horizon', description: 'APEX [Void Storm + Frost Beam + Expansion]: Rips reality apart. The screen becomes a kill zone.', icon: 'horizon', tier: 3 },
  [SpellType.JUDGMENT_DAY]: { name: 'Judgment Day', description: 'APEX [Holy Wrath + Inferno + Fatal Strike]: Orbital kinetic bombardment. Total annihilation.', icon: 'judgment', tier: 3 },
};

export const STATUS_EFFECT_DESCRIPTIONS = {
    'BURN': 'Deals damage over time.',
    'FREEZE': 'Stops movement completely.',
    'SHOCK': 'Briefly stuns and interrupts attacks.',
    'SLOW': 'Reduces movement speed by 50%.',
    'DOOM': 'Deals massive damage after a delay.',
    'BLEED': 'Taking increased damage from all sources.'
};

export const ARTIFACTS_POOL: Artifact[] = [
  // Commons
  { id: 'art_ruby', name: 'Ruby Fragment', description: '+8% Damage', rarity: 'COMMON', icon: 'ruby', maxStacks: 5, stats: { damage: 0.08 } },
  { id: 'art_emerald', name: 'Emerald Shard', description: '+10% Area', rarity: 'COMMON', icon: 'emerald', maxStacks: 5, stats: { area: 0.1 } },
  { id: 'art_sapphire', name: 'Sapphire Dust', description: '-4% Cooldown', rarity: 'COMMON', icon: 'sapphire', maxStacks: 5, stats: { cooldown: 0.04 } },
  { id: 'art_boots', name: 'Hermes Boots', description: '+5% Move Speed', rarity: 'COMMON', icon: 'broom', maxStacks: 3, stats: { speed: 0.05 } },
  
  // Rares
  { id: 'art_lens', name: 'Sniper Lens', description: '+25% Crit Damage', rarity: 'RARE', icon: 'lens', maxStacks: 3, stats: { critDamage: 0.25 } },
  { id: 'art_magnet', name: 'Flux Magnet', description: '+50% Pickup Range', rarity: 'RARE', icon: 'magnet', maxStacks: 2, stats: { pickupRange: 50 } },
  { id: 'art_tome', name: 'Forbidden Tome', description: '+15% Damage, +5% Area', rarity: 'RARE', icon: 'book', maxStacks: 3, stats: { damage: 0.15, area: 0.05 } },
  
  // Legendary
  { id: 'art_core', name: 'Fusion Core', description: '+50% Damage', rarity: 'LEGENDARY', icon: 'core', maxStacks: 1, stats: { damage: 0.5 } },
  { id: 'art_battery', name: 'Zero-Point Battery', description: '-25% Cooldown', rarity: 'LEGENDARY', icon: 'battery', maxStacks: 1, stats: { cooldown: 0.25 } },
  { id: 'art_gaia', name: 'Gaia\'s Heart', description: '+50 Max HP, +3 HP/sec', rarity: 'LEGENDARY', icon: 'heart', maxStacks: 1, stats: { maxHp: 50, regen: 3 } },
  
  // Mythic
  { id: 'art_skull', name: 'Lich King\'s Skull', description: '+100% Damage, -50% Max HP', rarity: 'MYTHIC', icon: 'skull', maxStacks: 1, stats: { damage: 1.0, maxHp: -0.5 } },
];

export const PASSIVES_POOL: Partial<UpgradeOption>[] = [
  { type: PassiveType.MIGHT, name: 'Might', description: 'Increases Damage by 10%', icon: 'might', rarity: 'PASSIVE' },
  { type: PassiveType.HASTE, name: 'Haste', description: 'Increases Move Speed by 8%', icon: 'haste', rarity: 'PASSIVE' },
  { type: PassiveType.QUICK_CHANT, name: 'Quick Chant', description: 'Reduces Cooldown by 8%', icon: 'chant', rarity: 'PASSIVE' },
  { type: PassiveType.EXPANSION, name: 'Expansion', description: 'Increases Spell Area by 12%', icon: 'expansion', rarity: 'PASSIVE' },
  { type: PassiveType.REGENERATION, name: 'Regeneration', description: '+1.0 HP Recovery per second', icon: 'regen', rarity: 'PASSIVE' },
  { type: PassiveType.VITALITY, name: 'Vitality', description: 'Increases Max HP by 20%', icon: 'vitality', rarity: 'PASSIVE' },
  { type: PassiveType.FATAL_STRIKE, name: 'Fatal Strike', description: '+8% Crit Chance, +15% Crit Dmg', icon: 'crit', rarity: 'PASSIVE' },
  { type: PassiveType.GREED, name: 'Greed', description: '+30% Pickup Range', icon: 'coin', rarity: 'PASSIVE' },
];

export const WAVE_SCHEDULE = [
  { startTime: 0, enemies: [EnemyType.INFECTED], spawnInterval: 450 },
  { startTime: 60, enemies: [EnemyType.INFECTED, EnemyType.CRAWLER], spawnInterval: 350 },
  { startTime: 120, enemies: [EnemyType.CRAWLER, EnemyType.HIVE], spawnInterval: 500 },
  // Boss Warning Phase (Horde)
  { startTime: 170, enemies: [EnemyType.INFECTED, EnemyType.CRAWLER], spawnInterval: 100, message: "ANOMALY DETECTED: SWARM APPROACHING" }, 
  // BOSS SPAWN
  { startTime: 180, enemies: [EnemyType.BOSS], spawnInterval: 99999, isBoss: true, message: "WARNING: SECTOR GUARDIAN DETECTED" },
  { startTime: 181, enemies: [EnemyType.MINION], spawnInterval: 2000 }, // Only minions during boss
  { startTime: 240, enemies: [EnemyType.CRAWLER, EnemyType.ELITE], spawnInterval: 500 },
  { startTime: 360, enemies: [EnemyType.BOSS], spawnInterval: 99999, isBoss: true, message: "FINAL CONTAINMENT BREACH: OMEGA" },
];

export const BESTIARY_DATA: Record<EnemyType, Partial<BestiaryEntry>> = {
  [EnemyType.INFECTED]: { name: "Infected", description: "Standard biological test subjects. Mindless aggression.", baseHp: 25, baseSpeed: "Slow", iconColor: COLORS.enemyBasic },
  [EnemyType.CRAWLER]: { name: "Crawler", description: "Cybernetically enhanced mutations. Fast and lethal.", baseHp: 18, baseSpeed: "Very Fast", iconColor: COLORS.enemyFast },
  [EnemyType.HIVE]: { name: "Hive Mind", description: "Walking biomass incubators. Extremely resilient.", baseHp: 180, baseSpeed: "Crawling", iconColor: COLORS.enemyTank },
  [EnemyType.ELITE]: { name: "Subject Alpha", description: "Failed super-soldier experiments. Drops rare loot.", baseHp: 600, baseSpeed: "Medium", iconColor: COLORS.enemyElite },
  [EnemyType.BOSS]: { name: "THE ABOMINATION", description: "A massive amalgamation of flesh and steel. KILL IT.", baseHp: 30000, baseSpeed: "Unstoppable", iconColor: COLORS.enemyBoss },
  [EnemyType.MINION]: { name: "Minion", description: "Parasitic spawn of the Abomination.", baseHp: 12, baseSpeed: "Fast", iconColor: COLORS.enemyBasic },
};

export const MAX_SPELL_LEVEL = 5;