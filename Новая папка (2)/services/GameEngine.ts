import { 
  Player, Enemy, Projectile, Particle, XpGem, ChestEntity, VisualEffect, 
  SpellType, PassiveType, EnemyType, GameState, UpgradeOption, 
  Artifact, SpellStats
} from '../types';
import { 
  COLORS, INITIAL_PLAYER_STATS, CLASSES, WAVE_SCHEDULE, BESTIARY_DATA, 
  MAP_SIZE 
} from '../constants';

interface Star {
    x: number;
    y: number;
    size: number;
    alpha: number;
}

export class GameEngine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  
  gameState: GameState = GameState.MENU;
  gameTime: number = 0;
  
  player: Player;
  enemies: Enemy[] = [];
  projectiles: Projectile[] = [];
  particles: Particle[] = [];
  xpGems: XpGem[] = [];
  chests: ChestEntity[] = [];
  visualEffects: VisualEffect[] = [];
  stars: Star[] = [];
  
  spells: Map<SpellType, SpellStats> = new Map();
  passives: Map<PassiveType, number> = new Map();
  artifacts: Artifact[] = [];
  killCounts: Record<EnemyType, number>;
  activeBoss: Enemy | null = null;
  
  onLevelUp: (level: number) => void;
  onChestFound: (rarity: 'COMMON' | 'LEGENDARY') => void;
  onGameOver: (stats: { time: number; level: number; kills: number }) => void;
  onUpdateState: () => void;
  
  animationFrameId: number | null = null;
  lastTime: number = 0;
  spawnTimer: number = 0;
  currentWaveIndex: number = 0;

  keys: Set<string> = new Set();
  mouse: { x: number, y: number } = { x: 0, y: 0 };

  constructor(
    canvas: HTMLCanvasElement, 
    onLevelUp: (level: number) => void,
    onChestFound: (rarity: 'COMMON' | 'LEGENDARY') => void,
    onGameOver: (stats: any) => void,
    onUpdateState: () => void
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.onLevelUp = onLevelUp;
    this.onChestFound = onChestFound;
    this.onGameOver = onGameOver;
    this.onUpdateState = onUpdateState;

    // Fix blurriness on high DPI screens
    const dpr = window.devicePixelRatio || 1;
    this.ctx.scale(dpr, dpr);

    this.player = JSON.parse(JSON.stringify(INITIAL_PLAYER_STATS));
    this.killCounts = {
        [EnemyType.INFECTED]: 0, 
        [EnemyType.CRAWLER]: 0, 
        [EnemyType.HIVE]: 0, 
        [EnemyType.ELITE]: 0, 
        [EnemyType.BOSS]: 0,
        [EnemyType.MINION]: 0
    };

    this.initStars();
    this.setupInput();
  }

  initStars() {
      this.stars = [];
      // Static deep space starfield
      const count = 200;
      for(let i=0; i<count; i++) {
          this.stars.push({
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
              size: Math.random() * 1.5 + 0.5,
              alpha: Math.random() * 0.7 + 0.1
          });
      }
  }

  setupInput() {
    window.addEventListener('keydown', (e) => this.keys.add(e.code));
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('mousemove', (e) => {
        const rect = this.canvas.getBoundingClientRect();
        this.mouse.x = e.clientX - rect.left;
        this.mouse.y = e.clientY - rect.top;
    });
  }

  start(classId: string) {
    const playerClass = CLASSES.find(c => c.id === classId);
    if (!playerClass) return;

    this.player = JSON.parse(JSON.stringify(INITIAL_PLAYER_STATS));
    this.player.x = MAP_SIZE / 2;
    this.player.y = MAP_SIZE / 2;
    this.player.classId = classId;
    
    // Apply class stats
    if (playerClass.stats) {
        Object.assign(this.player, playerClass.stats);
    }
    this.player.hp = this.player.maxHp;

    this.enemies = [];
    this.projectiles = [];
    this.particles = [];
    this.xpGems = [];
    this.chests = [];
    this.visualEffects = [];
    this.artifacts = [];
    this.spells.clear();
    this.passives.clear();
    this.gameTime = 0;
    this.currentWaveIndex = 0;
    this.activeBoss = null;
    
    this.addSpell(playerClass.startingSpell);

    this.gameState = GameState.PLAYING;
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  addSpell(type: SpellType) {
      if (this.spells.has(type)) return;
      
      const stats: SpellStats = {
          damage: 10,
          cooldown: 1.5,
          currentCooldown: 0,
          range: 200,
          area: 100,
          duration: 2,
          projectileSpeed: 5,
          count: 1,
          level: 1,
          isEvolved: false
      };

      // Base Stats Configuration
      switch(type) {
          case SpellType.MAGIC_BOLT: stats.damage = 15; stats.cooldown = 0.6; stats.projectileSpeed = 12; break;
          case SpellType.FIREBALL: stats.damage = 35; stats.cooldown = 2.2; stats.area = 70; stats.projectileSpeed = 8; break;
          case SpellType.SATELLITE: stats.damage = 12; stats.count = 1; stats.duration = 9999; break;
          case SpellType.SPIRIT: stats.damage = 18; stats.count = 1; stats.cooldown = 0.8; stats.projectileSpeed = 14; break;
          case SpellType.THUNDERSTORM: stats.damage = 50; stats.cooldown = 2.5; stats.area = 60; stats.count = 1; break;
          case SpellType.ELECTRIC_ZONE: stats.damage = 6; stats.cooldown = 0.4; stats.area = 90; stats.duration = 9999; break;
          case SpellType.FROST_NOVA: stats.damage = 12; stats.cooldown = 3.5; stats.area = 160; break;
          case SpellType.VOID_RIFT: stats.damage = 15; stats.cooldown = 4.5; stats.area = 110; stats.duration = 4; break;
          case SpellType.CYCLONE: stats.damage = 18; stats.cooldown = 1.8; stats.area = 45; stats.duration = 3; stats.projectileSpeed = 3; break;
          case SpellType.LASER: stats.damage = 60; stats.cooldown = 3.0; stats.range = 500; break;
          case SpellType.MINES: stats.damage = 70; stats.cooldown = 2.8; stats.area = 45; stats.count = 2; break;
          case SpellType.AURA: stats.damage = 10; stats.cooldown = 0.8; stats.area = 130; stats.duration = 9999; break;
      }

      this.spells.set(type, stats);
  }

  pause() {
      if (this.gameState === GameState.PLAYING) {
          this.gameState = GameState.PAUSED;
          if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
      }
  }

  resume() {
      if (this.gameState !== GameState.PLAYING) {
          this.gameState = GameState.PLAYING;
          this.lastTime = performance.now();
          this.loop(this.lastTime);
      }
  }

  applyUpgrade(option: UpgradeOption) {
      if (option.type === 'ARTIFACT') {
          if (option.artifactData) {
              this.artifacts.push(option.artifactData);
              this.applyArtifactStats(option.artifactData);
          }
      } else if (option.rarity === 'PASSIVE') {
          const current = this.passives.get(option.type as PassiveType) || 0;
          this.passives.set(option.type as PassiveType, current + 1);
          this.recalculatePlayerStats();
      } else if (option.type === 'CONSUMABLE') {
          this.player.hp = this.player.maxHp;
      } else {
          const spellType = option.type as SpellType;
          if (this.spells.has(spellType)) {
              const spell = this.spells.get(spellType)!;
              spell.level++;
              spell.damage *= 1.2;
              
              if (spell.level % 2 === 0) {
                  spell.area *= 1.15;
                  if (spellType === SpellType.SPIRIT) spell.count = (spell.count || 1) + 1;
                  if (spellType === SpellType.MAGIC_BOLT) spell.count = (spell.count || 1) + 1;
              } else {
                  spell.cooldown *= 0.9;
              }
              
              if (spellType === SpellType.SATELLITE || spellType === SpellType.MINES || spellType === SpellType.THUNDERSTORM) {
                  if (spell.level % 2 !== 0) spell.count = (spell.count || 1) + 1;
              }
          } else {
              this.addSpell(spellType);
          }
      }
  }

  applyArtifactStats(artifact: Artifact) {
      if (artifact.stats.maxHp) {
          this.player.maxHp += artifact.stats.maxHp;
          this.player.hp += artifact.stats.maxHp;
      }
      this.recalculatePlayerStats();
  }

  recalculatePlayerStats() {
      const baseClass = CLASSES.find(c => c.id === this.player.classId);
      const base = { ...INITIAL_PLAYER_STATS, ...baseClass?.stats };
      
      const mightLvl = this.passives.get(PassiveType.MIGHT) || 0;
      this.player.damageMultiplier = base.damageMultiplier + (mightLvl * 0.1);
      
      const hasteLvl = this.passives.get(PassiveType.HASTE) || 0;
      this.player.speedMultiplier = base.speedMultiplier + (hasteLvl * 0.08);

      const cdLvl = this.passives.get(PassiveType.QUICK_CHANT) || 0;
      this.player.cooldownMultiplier = Math.max(0.1, base.cooldownMultiplier - (cdLvl * 0.08));
      
      const areaLvl = this.passives.get(PassiveType.EXPANSION) || 0;
      this.player.areaMultiplier = base.areaMultiplier + (areaLvl * 0.12);
      
      const regenLvl = this.passives.get(PassiveType.REGENERATION) || 0;
      this.player.regen = base.regen + (regenLvl * 1.0);
      
      const vitLvl = this.passives.get(PassiveType.VITALITY) || 0;
      const hpRatio = this.player.hp / this.player.maxHp;
      const bonusMaxHp = base.maxHp * (vitLvl * 0.2);
      this.player.maxHp = base.maxHp + bonusMaxHp;
      this.player.hp = this.player.maxHp * hpRatio;

      this.artifacts.forEach(art => {
          if (art.stats.damage) this.player.damageMultiplier += art.stats.damage;
          if (art.stats.cooldown) this.player.cooldownMultiplier -= art.stats.cooldown;
          if (art.stats.speed) this.player.speedMultiplier += art.stats.speed;
          if (art.stats.area) this.player.areaMultiplier += art.stats.area;
          if (art.stats.regen) this.player.regen += art.stats.regen;
      });

      this.player.speed = base.speed * this.player.speedMultiplier;
  }

  loop(timestamp: number) {
      if (this.gameState !== GameState.PLAYING) return;
      
      const deltaTime = (timestamp - this.lastTime) / 1000;
      this.lastTime = timestamp;
      const cappedDt = Math.min(deltaTime, 0.1);

      this.update(cappedDt);
      this.draw();
      this.onUpdateState();

      this.animationFrameId = requestAnimationFrame((t) => this.loop(t));
  }

  update(dt: number) {
      this.gameTime += dt;
      
      if (this.player.hp < this.player.maxHp) {
          this.player.hp += this.player.regen * dt;
          if (this.player.hp > this.player.maxHp) this.player.hp = this.player.maxHp;
      }

      const moveDir = { x: 0, y: 0 };
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveDir.y -= 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveDir.y += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveDir.x -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveDir.x += 1;

      if (this.player.dashCooldown > 0) this.player.dashCooldown -= dt;
      if (this.keys.has('Space') && this.player.dashCooldown <= 0) {
          this.player.isDashing = true;
          this.player.dashCooldown = this.player.maxDashCooldown;
          this.player.x += moveDir.x * (this.player.speed * 15) * dt;
          this.player.y += moveDir.y * (this.player.speed * 15) * dt;
          
          // Dash particles
          for(let i=0; i<5; i++) {
            this.particles.push({
                id: Math.random().toString(),
                x: this.player.x + (Math.random() - 0.5) * 10,
                y: this.player.y + (Math.random() - 0.5) * 10,
                radius: 2, color: COLORS.playerGlow,
                velocity: { x: 0, y: 0 }, life: 0.3, maxLife: 0.3, markedForDeletion: false
            });
          }
      } else {
          this.player.isDashing = false;
      }

      if (moveDir.x !== 0 || moveDir.y !== 0) {
          const len = Math.sqrt(moveDir.x*moveDir.x + moveDir.y*moveDir.y);
          moveDir.x /= len;
          moveDir.y /= len;
          
          this.player.x += moveDir.x * this.player.speed * (this.player.isDashing ? 3 : 1);
          this.player.y += moveDir.y * this.player.speed * (this.player.isDashing ? 3 : 1);
          
          this.player.x = Math.max(0, Math.min(MAP_SIZE, this.player.x));
          this.player.y = Math.max(0, Math.min(MAP_SIZE, this.player.y));
          
          if (moveDir.x !== 0) this.player.facingAngle = Math.atan2(moveDir.y, moveDir.x);
      }

      this.updateSpells(dt);

      this.projectiles = this.projectiles.filter(p => !p.markedForDeletion);
      
      this.projectiles.forEach(p => {
          // Trail logic
          if (p.velocity && (p.type === SpellType.FIREBALL || p.type === SpellType.MAGIC_BOLT || p.type === SpellType.SPIRIT)) {
              if (Math.random() < 0.3) {
                  this.particles.push({
                      id: Math.random().toString(),
                      x: p.x + (Math.random() - 0.5) * p.radius,
                      y: p.y + (Math.random() - 0.5) * p.radius,
                      radius: p.radius * 0.4,
                      color: p.color,
                      life: 0.2, maxLife: 0.2,
                      velocity: { x: 0, y: 0 },
                      markedForDeletion: false
                  });
              }
          }

          if (p.orbitRadius) {
              p.orbitAngle = (p.orbitAngle || 0) + (p.rotationSpeed || 2) * dt;
              p.x = this.player.x + Math.cos(p.orbitAngle) * p.orbitRadius;
              p.y = this.player.y + Math.sin(p.orbitAngle) * p.orbitRadius;
          } else if (p.type === SpellType.ELECTRIC_ZONE || p.type === SpellType.AURA) {
              p.x = this.player.x;
              p.y = this.player.y;
          } else if (p.homing) {
              const target = this.findNearestEnemy(p.x, p.y);
              if (target) {
                  const angleToTarget = Math.atan2(target.y - p.y, target.x - p.x);
                  const speed = (p.velocity.x * p.velocity.x + p.velocity.y * p.velocity.y) > 0 
                                ? Math.sqrt(p.velocity.x * p.velocity.x + p.velocity.y * p.velocity.y) 
                                : (p.velocity.x || 10);
                  
                  // Smooth turning
                  const currentAngle = Math.atan2(p.velocity.y, p.velocity.x);
                  const lerpFactor = 0.1; // Turn speed
                  
                  // Simple snap for now to ensure hitting
                  p.velocity.x = Math.cos(angleToTarget) * speed;
                  p.velocity.y = Math.sin(angleToTarget) * speed;
              }
              p.x += p.velocity.x * (60 * dt);
              p.y += p.velocity.y * (60 * dt);

          } else if (p.velocity) {
               p.x += p.velocity.x * (60 * dt);
               p.y += p.velocity.y * (60 * dt);
          }

          if (p.life !== undefined && p.life < 999) {
             p.life -= dt;
             if (p.life <= 0) p.markedForDeletion = true;
          }
          
          if (p.tickTimer !== undefined) {
              p.tickTimer -= dt;
          }

          const canHit = p.tickTimer === undefined || p.tickTimer <= 0;
          
          if (canHit) {
              let hitCount = 0;
              this.enemies.forEach(e => {
                  const dx = p.x - e.x;
                  const dy = p.y - e.y;
                  const distSq = dx*dx + dy*dy;
                  const hitRad = e.radius + p.radius;
                  
                  if (distSq < hitRad * hitRad) {
                      e.hp -= p.damage;
                      const force = p.knockback || 0;
                      if (force > 0) {
                        if (p.velocity && (Math.abs(p.velocity.x) > 0.1 || Math.abs(p.velocity.y) > 0.1)) {
                             const speed = Math.sqrt(p.velocity.x*p.velocity.x + p.velocity.y*p.velocity.y);
                             e.pushback.x += (p.velocity.x / speed) * force;
                             e.pushback.y += (p.velocity.y / speed) * force;
                        } else {
                             e.pushback.x -= (dx/Math.sqrt(distSq)) * force;
                             e.pushback.y -= (dy/Math.sqrt(distSq)) * force;
                        }
                      }
                      
                      hitCount++;
                      if (p.penetration !== undefined && p.penetration < 999 && p.tickTimer === undefined) {
                           p.penetration--;
                           if (p.penetration <= 0) p.markedForDeletion = true;
                      }
                  }
              });

              if (p.tickTimer !== undefined && hitCount > 0) {
                  p.tickTimer = 0.5; 
              }
          }
      });

      this.spawnEnemies(dt);
      
      // Enemy Separation Logic
      for (let i = 0; i < this.enemies.length; i++) {
          const e1 = this.enemies[i];
          for (let j = i + 1; j < this.enemies.length; j++) {
              const e2 = this.enemies[j];
              const dx = e1.x - e2.x;
              const dy = e1.y - e2.y;
              const distSq = dx*dx + dy*dy;
              const radSum = e1.radius + e2.radius;
              
              if (distSq < radSum * radSum && distSq > 0.1) {
                  const dist = Math.sqrt(distSq);
                  const overlap = radSum - dist;
                  const nx = dx / dist;
                  const ny = dy / dist;
                  
                  const force = 1.0 * overlap; // Stronger push
                  e1.x += nx * force * dt * 5;
                  e1.y += ny * force * dt * 5;
                  e2.x -= nx * force * dt * 5;
                  e2.y -= ny * force * dt * 5;
              }
          }
      }

      this.enemies = this.enemies.filter(e => {
          if (e.hp <= 0) {
              this.killCounts[e.type]++;
              this.xpGems.push({
                  id: Math.random().toString(),
                  x: e.x, y: e.y,
                  radius: 4, color: COLORS.xpGem,
                  value: e.xpValue, markedForDeletion: false
              });
              
              if (Math.random() < 0.005 || e.type === EnemyType.BOSS || e.type === EnemyType.ELITE) {
                  this.onChestFound(e.type === EnemyType.BOSS ? 'LEGENDARY' : 'COMMON');
                  this.pause();
              }
              
              this.visualEffects.push({
                  x: e.x, y: e.y, radius: e.radius * 1.5, life: 0.3, maxLife: 0.3, type: 'NOVA', color: e.color
              });
              
              return false;
          }
          return true;
      });

      this.enemies.forEach(e => {
          const dx = this.player.x - e.x;
          const dy = this.player.y - e.y;
          const distSq = dx*dx + dy*dy;
          const dist = Math.sqrt(distSq);
          
          if (dist > 0) {
              e.x += (dx/dist) * e.speed;
              e.y += (dy/dist) * e.speed;
          }

          e.x += e.pushback.x;
          e.y += e.pushback.y;
          e.pushback.x *= 0.9;
          e.pushback.y *= 0.9;

          if (dist < this.player.radius + e.radius) {
              if (!this.player.isDashing) { 
                  this.player.hp -= e.damage * dt;
                  if (this.player.hp <= 0) {
                      this.gameState = GameState.GAME_OVER;
                      this.onGameOver({ time: this.gameTime, level: this.player.level, kills: this.player.killCount });
                  }
              }
          }
      });
      
      this.xpGems.forEach(g => {
          const dx = this.player.x - g.x;
          const dy = this.player.y - g.y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          
          if (dist < this.player.pickupRange) {
              g.x += (dx/dist) * 12;
              g.y += (dy/dist) * 12;
          }
          
          if (dist < this.player.radius) {
              g.markedForDeletion = true;
              this.gainXp(g.value);
          }
      });
      this.xpGems = this.xpGems.filter(g => !g.markedForDeletion);
      
      // Update Particles
      this.particles.forEach(p => {
          p.x += p.velocity.x;
          p.y += p.velocity.y;
          p.life -= dt;
      });
      this.particles = this.particles.filter(p => p.life > 0);
  }
  
  updateSpells(dt: number) {
      this.spells.forEach((stats, type) => {
          stats.currentCooldown -= dt;
          if (stats.currentCooldown <= 0) {
              this.castSpell(type, stats);
              stats.currentCooldown = stats.cooldown * this.player.cooldownMultiplier;
          }
      });
  }

  castSpell(type: SpellType, stats: SpellStats) {
      const damage = stats.damage * this.player.damageMultiplier;
      const count = stats.count || 1;
      const area = (stats.area || 100) * this.player.areaMultiplier;

      switch(type) {
          case SpellType.MAGIC_BOLT: {
              const activeCount = count + Math.floor(stats.level / 3);
              for(let i=0; i<activeCount; i++) {
                  setTimeout(() => {
                    const target = this.findNearestEnemy(this.player.x, this.player.y);
                    const angle = target 
                        ? Math.atan2(target.y - this.player.y, target.x - this.player.x)
                        : Math.random() * Math.PI * 2;
                        
                    this.projectiles.push({
                        id: Math.random().toString(),
                        x: this.player.x, y: this.player.y,
                        radius: 5, color: COLORS.projectile,
                        velocity: { x: Math.cos(angle)*(stats.projectileSpeed || 10), y: Math.sin(angle)*(stats.projectileSpeed || 10) },
                        damage, life: 2, penetration: 1, type, knockback: 2, markedForDeletion: false
                    });
                  }, i * 100);
              }
              break;
          }
          case SpellType.FIREBALL: {
              const target = this.findNearestEnemy(this.player.x, this.player.y);
              const angle = target 
                  ? Math.atan2(target.y - this.player.y, target.x - this.player.x)
                  : Math.random() * Math.PI * 2;
              this.projectiles.push({
                  id: Math.random().toString(),
                  x: this.player.x, y: this.player.y,
                  radius: 12, color: COLORS.fireball,
                  velocity: { x: Math.cos(angle)*(stats.projectileSpeed || 8), y: Math.sin(angle)*(stats.projectileSpeed || 8) },
                  damage, life: 3, penetration: 1, type, knockback: 4, markedForDeletion: false
              });
              break;
          }
          case SpellType.SPIRIT: {
            if (this.spells.has(SpellType.HOLY_WRATH)) return; 
            
            for(let i=0; i<count; i++) {
                setTimeout(() => {
                   if (this.gameState !== GameState.PLAYING) return;
                   const offsetAngle = (Math.PI * 2 * i) / count;
                   const startX = this.player.x + Math.cos(offsetAngle) * 20;
                   const startY = this.player.y + Math.sin(offsetAngle) * 20;
                   const vX = Math.cos(offsetAngle) * (stats.projectileSpeed || 14);
                   const vY = Math.sin(offsetAngle) * (stats.projectileSpeed || 14);

                   this.projectiles.push({ 
                       id: Math.random().toString(), 
                       x: startX, 
                       y: startY, 
                       radius: 8, color: COLORS.spirit, 
                       velocity: {x: vX, y: vY}, 
                       damage, crit: false, life: 6, penetration: 1, 
                       type: SpellType.SPIRIT, knockback: 1, markedForDeletion: false,
                       homing: true 
                   });
                }, i * 50); 
            }
            break;
          }
          case SpellType.SATELLITE: {
              const activeSats = this.projectiles.filter(p => p.type === SpellType.SATELLITE && !p.markedForDeletion);
              if (activeSats.length < count) {
                  for(let i=0; i < count - activeSats.length; i++) {
                       this.projectiles.push({
                           id: Math.random().toString(),
                           x: this.player.x, y: this.player.y,
                           radius: 8, color: COLORS.satellite,
                           velocity: {x:0,y:0},
                           orbitRadius: 80 * this.player.areaMultiplier,
                           orbitAngle: (Math.PI * 2 / count) * i,
                           rotationSpeed: 3,
                           damage, life: 9999, penetration: 9999, type, knockback: 3, markedForDeletion: false,
                           tickTimer: 0
                       });
                  }
              }
              break;
          }
          case SpellType.ELECTRIC_ZONE: {
              const zone = this.projectiles.find(p => p.type === SpellType.ELECTRIC_ZONE && !p.markedForDeletion);
              if (!zone) {
                  this.projectiles.push({
                      id: Math.random().toString(),
                      x: this.player.x, y: this.player.y,
                      radius: area, color: COLORS.electric + '44',
                      velocity: {x:0, y:0},
                      damage, life: stats.duration || 5, penetration: 9999, type, knockback: 0.1, markedForDeletion: false,
                      tickTimer: 0 
                  });
              } else {
                  zone.life = stats.duration || 5; 
                  zone.radius = area;
              }
              break;
          }
          case SpellType.THUNDERSTORM: {
              for(let i=0; i<count; i++) {
                   setTimeout(() => {
                       const tx = this.player.x + (Math.random() - 0.5) * 600;
                       const ty = this.player.y + (Math.random() - 0.5) * 600;
                       this.visualEffects.push({
                           x: tx, y: ty, radius: area, life: 0.5, maxLife: 0.5, type: 'EXPLOSION', color: COLORS.thunderstorm
                       });
                       this.enemies.forEach(e => {
                           const d = Math.sqrt(Math.pow(e.x - tx, 2) + Math.pow(e.y - ty, 2));
                           if (d < area) {
                               e.hp -= damage * 2;
                           }
                       });
                   }, i * 200);
              }
              break;
          }
          case SpellType.FROST_NOVA: {
               this.visualEffects.push({
                   x: this.player.x, y: this.player.y, radius: area, life: 0.5, maxLife: 0.5, type: 'NOVA', color: COLORS.frostNova
               });
               this.enemies.forEach(e => {
                   const d = Math.sqrt(Math.pow(e.x - this.player.x, 2) + Math.pow(e.y - this.player.y, 2));
                   if (d < area) {
                       e.hp -= damage;
                   }
               });
               break;
          }
          case SpellType.VOID_RIFT: {
              const tx = this.player.x + (Math.random() - 0.5) * 300;
              const ty = this.player.y + (Math.random() - 0.5) * 300;
              this.projectiles.push({
                  id: Math.random().toString(),
                  x: tx, y: ty,
                  radius: area, color: COLORS.voidRift + '66',
                  velocity: {x:0,y:0},
                  damage, life: 4, penetration: 9999, type, knockback: -2,
                  markedForDeletion: false,
                  tickTimer: 0
              });
              break;
          }
          case SpellType.CYCLONE: {
              const angle = Math.random() * Math.PI * 2;
              this.projectiles.push({
                  id: Math.random().toString(),
                  x: this.player.x, y: this.player.y,
                  radius: area * 0.5, color: COLORS.cyclone,
                  velocity: { x: Math.cos(angle)*3, y: Math.sin(angle)*3 },
                  damage, life: 5, penetration: 9999, type, knockback: 5, markedForDeletion: false,
                  tickTimer: 0
              });
              break;
          }
          case SpellType.MINES: {
              for(let i=0; i<count; i++) {
                   const angle = Math.random() * Math.PI * 2;
                   const dist = 50 + Math.random() * 100;
                   this.projectiles.push({
                       id: Math.random().toString(),
                       x: this.player.x + Math.cos(angle)*dist,
                       y: this.player.y + Math.sin(angle)*dist,
                       radius: 10, color: COLORS.mine,
                       velocity: {x:0,y:0},
                       damage: damage * 3, life: 20, penetration: 1, type, knockback: 5, markedForDeletion: false
                   });
              }
              break;
          }
          case SpellType.LASER: {
               let target = this.findNearestEnemy(this.player.x, this.player.y);
               const angle = target 
                  ? Math.atan2(target.y - this.player.y, target.x - this.player.x)
                  : Math.random() * Math.PI * 2;
               
               this.projectiles.push({
                  id: Math.random().toString(),
                  x: this.player.x, y: this.player.y,
                  radius: 4, color: COLORS.laser,
                  velocity: { x: Math.cos(angle)*25, y: Math.sin(angle)*25 },
                  damage: damage * 2, life: 1, penetration: 999, type, knockback: 0, markedForDeletion: false
               });
               break;
          }
          case SpellType.AURA: {
               const aura = this.projectiles.find(p => p.type === SpellType.AURA && !p.markedForDeletion);
               if (!aura) {
                  this.projectiles.push({
                      id: Math.random().toString(),
                      x: this.player.x, y: this.player.y,
                      radius: area, color: COLORS.aura + '33',
                      velocity: {x:0, y:0},
                      damage, life: 999, penetration: 9999, type, knockback: 0.5, markedForDeletion: false,
                      tickTimer: 0 
                  });
              } else {
                  aura.radius = area;
                  aura.life = 999;
              }
              break;
          }
      }
  }

  findNearestEnemy(x: number, y: number): Enemy | null {
      let nearest: Enemy | null = null;
      let minDist = Infinity;
      this.enemies.forEach(e => {
          const dx = e.x - x;
          const dy = e.y - y;
          const dist = dx*dx + dy*dy;
          if (dist < minDist) {
              minDist = dist;
              nearest = e;
          }
      });
      return nearest;
  }

  spawnEnemies(dt: number) {
      this.spawnTimer += dt;
      const wave = WAVE_SCHEDULE[this.currentWaveIndex];
      if (this.currentWaveIndex < WAVE_SCHEDULE.length - 1) {
          if (this.gameTime > WAVE_SCHEDULE[this.currentWaveIndex + 1].startTime) {
              this.currentWaveIndex++;
          }
      }

      const spawnInterval = (wave?.spawnInterval || 1000) / 1000;
      if (this.spawnTimer > spawnInterval) {
          this.spawnTimer = 0;
          
          const angle = Math.random() * Math.PI * 2;
          const viewRad = Math.max(this.canvas.width, this.canvas.height) / 2 + 100;
          
          const type = wave.enemies[Math.floor(Math.random() * wave.enemies.length)];
          const data = BESTIARY_DATA[type];
          
          const enemy: Enemy = {
              id: Math.random().toString(),
              x: this.player.x + Math.cos(angle)*viewRad,
              y: this.player.y + Math.sin(angle)*viewRad,
              type: type,
              hp: (data.baseHp || 10) * (1 + this.gameTime / 300), 
              maxHp: (data.baseHp || 10) * (1 + this.gameTime / 300),
              speed: 1 + (this.gameTime / 600),
              baseSpeed: 1,
              damage: 10,
              xpValue: 5,
              pushback: {x:0, y:0},
              angle: 0,
              statusEffects: [],
              radius: type === EnemyType.BOSS ? 60 : (type === EnemyType.HIVE ? 25 : 15),
              color: data.iconColor || '#fff',
              markedForDeletion: false
          };
          
          if (type === EnemyType.BOSS) {
              this.activeBoss = enemy;
              enemy.hp = 30000;
              enemy.maxHp = 30000;
          }

          this.enemies.push(enemy);
      }
  }

  gainXp(amount: number) {
      this.player.xp += amount;
      if (this.player.xp >= this.player.maxXp) {
          this.player.xp -= this.player.maxXp;
          this.player.level++;
          this.player.maxXp *= 1.2;
          this.onLevelUp(this.player.level);
          this.pause();
      }
  }

  draw() {
      // CLEAR
      this.ctx.fillStyle = '#020617';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

      // Stars (Static Background)
      this.stars.forEach(star => {
          this.ctx.globalAlpha = star.alpha;
          this.ctx.fillStyle = '#ffffff';
          this.ctx.beginPath();
          this.ctx.arc(star.x, star.y, star.size, 0, Math.PI*2);
          this.ctx.fill();
      });
      this.ctx.globalAlpha = 1.0;

      this.ctx.save();
      
      // Camera Transform
      const cx = this.canvas.width / 2 - this.player.x;
      const cy = this.canvas.height / 2 - this.player.y;
      this.ctx.translate(cx, cy);

      // Grid Drawing (Subtle)
      this.ctx.strokeStyle = '#1e293b';
      this.ctx.lineWidth = 1;
      this.ctx.globalAlpha = 0.3;
      this.ctx.beginPath();
      
      const gridSize = 100;
      const viewLeft = this.player.x - this.canvas.width / 2 - gridSize;
      const viewRight = this.player.x + this.canvas.width / 2 + gridSize;
      const viewTop = this.player.y - this.canvas.height / 2 - gridSize;
      const viewBottom = this.player.y + this.canvas.height / 2 + gridSize;

      const startX = Math.floor(viewLeft / gridSize) * gridSize;
      const endX = Math.floor(viewRight / gridSize) * gridSize;
      const startY = Math.floor(viewTop / gridSize) * gridSize;
      const endY = Math.floor(viewBottom / gridSize) * gridSize;

      for (let x = startX; x <= endX; x += gridSize) {
          this.ctx.moveTo(x, startY);
          this.ctx.lineTo(x, endY);
      }
      for (let y = startY; y <= endY; y += gridSize) {
          this.ctx.moveTo(startX, y);
          this.ctx.lineTo(endX, y);
      }
      this.ctx.stroke();
      this.ctx.globalAlpha = 1.0;

      // Particles
      this.particles.forEach(p => {
          this.ctx.fillStyle = p.color;
          this.ctx.globalAlpha = p.life / p.maxLife;
          this.ctx.beginPath();
          this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.globalAlpha = 1.0;
      });

      // Visual Effects (Explosions)
      this.visualEffects.forEach(v => {
          this.ctx.fillStyle = v.color;
          this.ctx.globalAlpha = v.life / v.maxLife;
          this.ctx.beginPath();
          this.ctx.arc(v.x, v.y, v.radius, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.globalAlpha = 1.0;
          v.life -= 0.016; 
      });
      this.visualEffects = this.visualEffects.filter(v => v.life > 0);

      // Gems
      this.xpGems.forEach(g => {
          this.ctx.fillStyle = COLORS.xpGem;
          this.ctx.shadowBlur = 5;
          this.ctx.shadowColor = COLORS.xpGem;
          this.ctx.beginPath();
          this.ctx.moveTo(g.x, g.y - g.radius);
          this.ctx.lineTo(g.x + g.radius, g.y);
          this.ctx.lineTo(g.x, g.y + g.radius);
          this.ctx.lineTo(g.x - g.radius, g.y);
          this.ctx.closePath();
          this.ctx.fill();
          this.ctx.shadowBlur = 0;
      });

      // Enemies
      this.enemies.forEach(e => {
          this.ctx.fillStyle = e.color;
          this.ctx.strokeStyle = '#000000';
          this.ctx.lineWidth = 1;
          
          this.ctx.beginPath();
          if (e.type === EnemyType.INFECTED || e.type === EnemyType.CRAWLER) {
              // Jagged shape
              const spikes = 5;
              const outerRadius = e.radius;
              const innerRadius = e.radius * 0.6;
              for(let i=0; i<spikes*2; i++){
                  const r = (i%2 === 0) ? outerRadius : innerRadius;
                  const a = (Math.PI * i / spikes) + (this.gameTime * 2);
                  this.ctx.lineTo(e.x + Math.cos(a)*r, e.y + Math.sin(a)*r);
              }
              this.ctx.closePath();
          } else if (e.type === EnemyType.BOSS) {
              this.ctx.shadowBlur = 20;
              this.ctx.shadowColor = e.color;
              this.ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
              this.ctx.closePath();
          } else {
              this.ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
          }
          this.ctx.fill();
          this.ctx.stroke();
          this.ctx.shadowBlur = 0;
          
          // Glow core
          this.ctx.fillStyle = 'rgba(255,255,255,0.2)';
          this.ctx.beginPath();
          this.ctx.arc(e.x, e.y, e.radius * 0.4, 0, Math.PI * 2);
          this.ctx.fill();
      });

      // Projectiles
      this.projectiles.forEach(p => {
          this.ctx.fillStyle = p.color;
          this.ctx.shadowBlur = 8;
          this.ctx.shadowColor = p.color;
          
          if (p.type === SpellType.SPIRIT) {
              // GHOST SHAPE RESTORED
              this.ctx.save();
              this.ctx.translate(p.x, p.y);
              // Face velocity
              if (p.velocity && (p.velocity.x !== 0 || p.velocity.y !== 0)) {
                  this.ctx.rotate(Math.atan2(p.velocity.y, p.velocity.x) + Math.PI/2);
              }
              
              // Draw Body
              this.ctx.beginPath();
              this.ctx.arc(0, -2, p.radius, Math.PI, 0); // Head
              this.ctx.lineTo(p.radius, p.radius); 
              // Tail / Ruffles
              this.ctx.lineTo(0, p.radius - 3);
              this.ctx.lineTo(-p.radius, p.radius);
              this.ctx.lineTo(-p.radius, -2);
              this.ctx.fill();
              
              // Eyes
              this.ctx.fillStyle = 'rgba(0,0,0,0.5)';
              this.ctx.beginPath();
              this.ctx.arc(-3, -2, 2, 0, Math.PI*2);
              this.ctx.arc(3, -2, 2, 0, Math.PI*2);
              this.ctx.fill();
              
              this.ctx.restore();

          } else if (p.type === SpellType.MAGIC_BOLT) {
              // Energy Shard shape
              this.ctx.save();
              this.ctx.translate(p.x, p.y);
              const rot = Math.atan2(p.velocity.y, p.velocity.x);
              this.ctx.rotate(rot);
              
              this.ctx.beginPath();
              this.ctx.ellipse(0, 0, p.radius * 2, p.radius * 0.5, 0, 0, Math.PI*2);
              this.ctx.fill();
              this.ctx.restore();

          } else if (p.type === SpellType.CYCLONE) {
              // Spiral shape
              this.ctx.save();
              this.ctx.translate(p.x, p.y);
              this.ctx.rotate(this.gameTime * 10);
              
              this.ctx.strokeStyle = p.color;
              this.ctx.lineWidth = 3;
              this.ctx.beginPath();
              // Draw 2 spiral arms
              for(let i=0; i<2; i++) {
                 this.ctx.rotate(Math.PI);
                 this.ctx.moveTo(0,0);
                 this.ctx.quadraticCurveTo(p.radius, p.radius, p.radius*1.5, 0);
              }
              this.ctx.stroke();
              this.ctx.restore();

          } else if (p.type === SpellType.VOID_RIFT) {
             // Dark Hole with ring
             this.ctx.fillStyle = '#000';
             this.ctx.beginPath();
             this.ctx.arc(p.x, p.y, p.radius * 0.8, 0, Math.PI*2);
             this.ctx.fill();
             
             this.ctx.strokeStyle = p.color;
             this.ctx.lineWidth = 2;
             this.ctx.beginPath();
             this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI*2);
             this.ctx.stroke();

          } else if (p.type === SpellType.ELECTRIC_ZONE) {
             // Crackling ring
             this.ctx.strokeStyle = p.color;
             this.ctx.lineWidth = 2;
             this.ctx.beginPath();
             const segments = 20;
             for(let i=0; i<=segments; i++) {
                 const angle = (i/segments) * Math.PI * 2;
                 const r = p.radius + (Math.random() - 0.5) * 5;
                 const px = p.x + Math.cos(angle) * r;
                 const py = p.y + Math.sin(angle) * r;
                 if(i===0) this.ctx.moveTo(px, py);
                 else this.ctx.lineTo(px, py);
             }
             this.ctx.closePath();
             this.ctx.stroke();
             this.ctx.fillStyle = p.color;
             this.ctx.globalAlpha = 0.1;
             this.ctx.fill();
             this.ctx.globalAlpha = 1.0;

          } else if (p.type === SpellType.SATELLITE) {
              // Mechanical Sphere
              this.ctx.beginPath();
              this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI*2);
              this.ctx.fill();
              
              // Crosshair/Tech lines
              this.ctx.strokeStyle = '#fff';
              this.ctx.lineWidth = 1;
              this.ctx.beginPath();
              this.ctx.moveTo(p.x - p.radius, p.y);
              this.ctx.lineTo(p.x + p.radius, p.y);
              this.ctx.moveTo(p.x, p.y - p.radius);
              this.ctx.lineTo(p.x, p.y + p.radius);
              this.ctx.stroke();
              
              // Tether
              this.ctx.strokeStyle = p.color;
              this.ctx.globalAlpha = 0.2;
              this.ctx.beginPath();
              this.ctx.moveTo(this.player.x, this.player.y);
              this.ctx.lineTo(p.x, p.y);
              this.ctx.stroke();
              this.ctx.globalAlpha = 1.0;

          } else {
             // Default ball
             this.ctx.beginPath();
             this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
             this.ctx.fill();
          }
          
          this.ctx.shadowBlur = 0;
      });

      // Player
      this.ctx.fillStyle = COLORS.player;
      this.ctx.beginPath();
      this.ctx.arc(this.player.x, this.player.y, this.player.radius, 0, Math.PI * 2);
      this.ctx.fill();
      
      this.ctx.shadowBlur = 15;
      this.ctx.shadowColor = COLORS.playerGlow;
      this.ctx.strokeStyle = COLORS.playerGlow;
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
      this.ctx.shadowBlur = 0;

      this.ctx.restore();
  }
}
