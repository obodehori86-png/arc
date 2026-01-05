

export enum GameState {
  MENU = 'MENU',
  CLASS_SELECT = 'CLASS_SELECT',
  BESTIARY = 'BESTIARY',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED', 
  CHEST_OPENING = 'CHEST_OPENING', 
  GAME_PAUSED = 'GAME_PAUSED', 
  GAME_OVER = 'GAME_OVER',
  AI_TERMINAL = 'AI_TERMINAL'
}

export interface Vector2D {
  x: number;
  y: number;
}

export interface Entity {
  id: string;
  x: number;
  y: number;
  radius: number;
  color: string;
  markedForDeletion: boolean;
}

export interface StatusEffect {
  type: 'BURN' | 'SLOW' | 'SHOCK' | 'FREEZE' | 'DOOM' | 'BLEED';
  duration: number;
  magnitude: number; 
  timer: number;
  tickTimer?: number;
}

export interface Player extends Entity {
  hp: number;
  maxHp: number;
  regen: number; 
  xp: number;
  maxXp: number;
  level: number;
  speed: number;
  pickupRange: number;
  damageMultiplier: number;
  areaMultiplier: number;
  cooldownMultiplier: number; 
  speedMultiplier: number;
  critChance: number; 
  critDamage: number; 
  classId: string;
  killCount: number;
  dashCooldown: number;
  maxDashCooldown: number;
  isDashing: boolean;
  facingAngle: number;
}

export enum EnemyType {
  INFECTED = 'INFECTED', 
  CRAWLER = 'CRAWLER',   
  HIVE = 'HIVE',         
  ELITE = 'ELITE',
  BOSS = 'BOSS',
  MINION = 'MINION'
}

export enum BossState {
  IDLE = 'IDLE',
  CHASE = 'CHASE',
  DASH = 'DASH',
  ATTACK = 'ATTACK'
}

export interface Enemy extends Entity {
  type: EnemyType;
  hp: number;
  maxHp: number;
  speed: number;
  baseSpeed: number;
  damage: number;
  xpValue: number;
  pushback: Vector2D;
  angle: number; 
  statusEffects: StatusEffect[];
  bossState?: BossState;
  stateTimer?: number;
}

export interface Particle extends Entity {
  life: number;
  maxLife: number;
  velocity: Vector2D;
}

export interface Projectile extends Entity {
  velocity: Vector2D;
  damage: number;
  life: number;
  maxLife?: number;
  penetration: number;
  type: SpellType;
  knockback: number;
  crit?: boolean;
  rotationSpeed?: number;
  orbitAngle?: number;
  orbitRadius?: number;
  isMine?: boolean;
  isBeam?: boolean;
  width?: number;
  target?: Vector2D;
  tickTimer?: number; // For DOT areas like Void Rift
  homing?: boolean;
}

export interface VisualEffect {
  x: number;
  y: number;
  radius: number;
  type: 'NOVA' | 'EXPLOSION' | 'RUNE';
  life: number;
  maxLife: number;
  color: string;
}

export interface XpGem extends Entity {
  value: number;
}

export interface ChestEntity extends Entity {
  rarity: 'COMMON' | 'LEGENDARY';
  unlockTimer: number;
  maxUnlockTimer: number;
  isUnlocking: boolean;
}

export enum SpellType {
  // Tier 1: Base Weapons
  MAGIC_BOLT = 'Magic Bolt',
  SATELLITE = 'Satellite',
  ELECTRIC_ZONE = 'Electric Zone',
  FIREBALL = 'Fireball',
  THUNDERSTORM = 'Thunderstorm',
  SPIRIT = 'Spirit',
  FROST_NOVA = 'Frost Nova',
  VOID_RIFT = 'Void Rift',
  CYCLONE = 'Cyclone',
  LASER = 'Laser Lance',
  MINES = 'Proximity Mine',
  AURA = 'Divine Aura',

  // Tier 2: Dual-Link Fusions (Base + Base)
  PLASMA_FLARE = 'Plasma Flare', // Fireball + Magic Bolt
  TESLA_COIL = 'Tesla Coil', // Electric Zone + Satellite
  VOID_STORM = 'Void Storm', // Cyclone + Void Rift
  FROST_BEAM = 'Frost Beam', // Laser + Frost Nova
  HOLY_WRATH = 'Holy Wrath', // Aura + Spirit
  INFERNO_BOMB = 'Inferno Bomb', // Mines + Fireball (Alt)
  THUNDER_CLAP = 'Thunder Clap', // Thunderstorm + Magic Bolt (Alt)

  // Tier 3: Apex Protocols (Fusion + Fusion + Passive)
  NEUTRON_STAR = 'Neutron Star', // Plasma Flare + Tesla Coil + Might
  EVENT_HORIZON = 'Event Horizon', // Void Storm + Frost Beam + Expansion
  JUDGMENT_DAY = 'Judgment Day' // Holy Wrath + Inferno Bomb + Fatal Strike
}

export enum PassiveType {
  MIGHT = 'Might',         
  HASTE = 'Haste',         
  QUICK_CHANT = 'Quick Chant', 
  EXPANSION = 'Expansion', 
  REGENERATION = 'Regeneration', 
  VITALITY = 'Vitality',
  FATAL_STRIKE = 'Fatal Strike',
  GREED = 'Greed'
}

export interface SpellStats {
  damage: number;
  cooldown: number;
  currentCooldown: number;
  range: number;
  area: number;
  duration?: number;
  projectileSpeed?: number;
  count?: number;
  level: number;
  isEvolved: boolean; 
  critChanceBonus?: number;
}

export type UpgradeType = SpellType | PassiveType | 'ARTIFACT' | 'CONSUMABLE';

export interface Artifact {
  id: string;
  name: string;
  description: string;
  rarity: 'COMMON' | 'RARE' | 'LEGENDARY' | 'MYTHIC';
  icon: string;
  maxStacks: number;
  stats: Partial<{
    damage: number; 
    area: number;
    cooldown: number;
    speed: number;
    maxHp: number;
    pickupRange: number;
    regen: number;
    critChance: number;
    critDamage: number;
  }>;
}

export interface PlayerClass {
  id: string;
  name: string;
  description: string;
  startingSpell: SpellType;
  stats: Partial<Player>;
  icon: string;
}

export interface UpgradeOption {
  id: string;
  name: string;
  description: string;
  type: UpgradeType;
  icon: string;
  rarity: 'COMMON' | 'RARE' | 'LEGENDARY' | 'EPIC' | 'FUSION' | 'APEX' | 'PASSIVE' | 'MYTHIC' | 'CONSUMABLE';
  artifactData?: Artifact;
  isEvolution?: boolean;
  level?: number;
  ingredients?: string[]; // For UI display
}

export interface BestiaryEntry {
  type: EnemyType;
  name: string;
  description: string;
  baseHp: number;
  baseSpeed: string;
  kills: number;
  iconColor: string;
}