import Phaser from 'phaser';
import { ASSET_MANIFEST } from '../config/assetManifest.js';
import { COLORS, DEPTH } from '../config/constants.js';
import { DepthManager } from '../gfx/DepthManager.js';
import { LightingSystem } from '../gfx/LightingSystem.js';
import { Juice } from '../vfx/Juice.js';
import { AnimController } from './AnimController.js';

const CHAIN_OFFSETS = [
  { ox: -22, oy: -40, len: 1.0 },
  { ox: 22, oy: -40, len: 1.0 },
  { ox: -28, oy: -24, len: 0.85 },
  { ox: 28, oy: -24, len: 0.85 }
];

/**
 * Subject-09 (The Chimera Bear) Multi-Part Rig & Boss AI.
 */
export class MonsterBear {
  constructor(scene, x, y, lighting, effects) {
    this.scene = scene;
    this.lighting = lighting;
    this.effects = effects;

    this.maxHp = 1500;
    this.hp = 1500;
    this.phase = 1;
    this.undyingActive = false;
    this.dead = false;
    this.aiEnabled = false;

    this.staticStacks = 0;
    this.slowTimer = 0;
    this.staggerTimer = 0;
    this.state = 'idle'; // idle | windup | attack | stagger
    this.attackTimer = 0;
    this.cooldowns = { swipe: 0.6, charge: 2.0, slam: 3.5, pulse: 4.0 };
    this.lastVx = 0;
    this.lastVy = 0;

    // Contact shadow
    this.shadow = scene.add
      .image(x, y - 2, 'actor_shadow')
      .setDepth(DEPTH.SHADOW)
      .setScale(2.8, 1.8)
      .setAlpha(0.55)
      .setBlendMode(Phaser.BlendModes.MULTIPLY);

    // Cast shadow
    this.castShadow = scene.add
      .sprite(x, y, 'bear_body')
      .setOrigin(0.5, 1.0)
      .setTintFill(0x050713)
      .setAlpha(0.32)
      .setScale(1, -0.38)
      .setDepth(DEPTH.SHADOW + 1)
      .setBlendMode(Phaser.BlendModes.MULTIPLY);

    // 1. Body
    const bodyKey = scene.textures.exists('bear_body') ? 'bear_body' : 'bear_body';
    this.body = scene.add.sprite(x, y, bodyKey);
    LightingSystem.setLit(this.body, true);
    DepthManager.prepareUpright(this.body);
    if (ASSET_MANIFEST.bear_body?.pivot) {
      this.body.setOrigin(ASSET_MANIFEST.bear_body.pivot[0], ASSET_MANIFEST.bear_body.pivot[1]);
      this.castShadow.setOrigin(ASSET_MANIFEST.bear_body.pivot[0], ASSET_MANIFEST.bear_body.pivot[1]);
    }

    this.anim = new AnimController(scene, this.body, 'bear_body', ASSET_MANIFEST.bear_body ?? null);
    this.anim.play('idle_breathe', { fallbackTexture: 'bear_body' });

    // 2. Embedded Man
    this.embeddedMan = scene.add.sprite(x, y - 28, 'bear_embedded_man').setOrigin(0.5, 0.5);
    LightingSystem.setLit(this.embeddedMan, true);

    // 3. Broken Red Halo + additive glow + Light2D flare light
    this.haloGlow = scene.add
      .image(x, y - 68, 'soft_light_mask')
      .setScale(0.32)
      .setTint(COLORS.BEAR_RED_HIGHLIGHT)
      .setAlpha(0.4)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(DEPTH.LIGHT_GLOW);

    this.halo = scene.add
      .sprite(x, y - 68, 'bear_halo')
      .setOrigin(0.5, 0.5)
      .setDepth(DEPTH.OVERHEAD + 5);

    this.haloLight = lighting
      ? lighting.addLight({
          target: this.halo,
          radius: 120,
          intensity: 1.35,
          color: COLORS.BEAR_RED_HIGHLIGHT,
          tint: '217, 30, 54',
          tintAlpha: 0.22,
          flicker: 3
        })
      : null;

    // 4. 4 Broken Lab Chains (pendulum physics)
    this.chains = CHAIN_OFFSETS.map((cfg) => {
      const sprite = scene.add
        .sprite(x + cfg.ox, y + cfg.oy, 'bear_chain')
        .setOrigin(0.5, 0)
        .setScale(1, cfg.len);
      LightingSystem.setLit(sprite, true);
      return {
        sprite,
        ox: cfg.ox,
        oy: cfg.oy,
        angle: 0,
        angVel: 0
      };
    });

    this.orbitSparks = [];
    this.projectiles = [];
    this.syncParts(0, 16);
  }

  get x() {
    return this.body.x;
  }

  get y() {
    return this.body.y;
  }

  setPosition(x, y) {
    this.body.setPosition(x, y);
    this.syncParts(0, 16);
  }

  syncParts(time, delta) {
    if (!this.body || !this.body.active) return;
    const bx = this.body.x;
    const by = this.body.y;
    const breathe = Math.sin(time * 0.004) * 1.4;

    this.shadow.setPosition(bx, by - 2);
    this.castShadow.setPosition(bx, by);
    DepthManager.sort(this.body);

    if (this.embeddedMan && this.embeddedMan.active) {
      const dirOffset = this.body.flipX ? -4 : 4;
      this.embeddedMan
        .setPosition(bx + dirOffset, by - 28 + breathe)
        .setDepth(this.body.depth + 2);
    }

    if (this.halo && this.halo.active) {
      const haloBob = Math.sin(time * 0.0055) * 2.5;
      const flare = this.state === 'windup' || this.undyingActive ? 1.25 : 1.0;
      this.halo
        .setPosition(bx, by - 68 + haloBob)
        .setScale(flare)
        .setDepth(this.body.depth + 8);
      this.haloGlow.setPosition(this.halo.x, this.halo.y);
      this.haloGlow.setScale(this.state === 'windup' || this.undyingActive ? 0.48 : 0.32);

      if (this.haloLight) {
        this.haloLight.intensity = this.state === 'windup' ? 2.6 : (this.phase === 2 ? 1.85 : 1.35);
      }
    }

    // Damped pendulum chains
    const dt = Math.min(0.05, delta / 1000);
    const accelImpulse = -this.lastVx * 0.04;
    for (let i = 0; i < this.chains.length; i += 1) {
      const c = this.chains[i];
      if (!c.sprite.active) continue;
      const spring = -18 * c.angle;
      const damping = -4.2 * c.angVel;
      c.angVel += (spring + damping + accelImpulse * (i % 2 === 0 ? 1 : 0.85)) * dt;
      c.angle = Phaser.Math.Clamp(c.angle + c.angVel * dt, -1.1, 1.1);

      const flipSign = this.body.flipX ? -1 : 1;
      c.sprite
        .setPosition(bx + c.ox * flipSign, by + c.oy + breathe * 0.5)
        .setRotation(c.angle)
        .setDepth(this.body.depth + (c.oy > -30 ? 3 : 1));
    }

    // Orbiting Stormbrand Static sparks
    for (let i = 0; i < this.orbitSparks.length; i += 1) {
      const s = this.orbitSparks[i];
      const a = time * 0.006 + (Math.PI * 2 * i) / Math.max(1, this.orbitSparks.length);
      s.setPosition(bx + Math.cos(a) * 34, by - 28 + Math.sin(a) * 14).setDepth(this.body.depth + 10);
    }
  }

  setStaticStacks(n) {
    this.staticStacks = Phaser.Math.Clamp(n, 0, 5);
    while (this.orbitSparks.length < this.staticStacks) {
      const sp = this.scene.add
        .image(this.x, this.y, 'spark_particle')
        .setTint(COLORS.LIGHTNING_CYAN)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setScale(1.1);
      this.orbitSparks.push(sp);
    }
    while (this.orbitSparks.length > this.staticStacks) {
      const sp = this.orbitSparks.pop();
      sp.destroy();
    }
  }

  applySlow(durationSec = 1.5) {
    this.slowTimer = Math.max(this.slowTimer, durationSec);
  }

  stagger(durationSec = 1.0) {
    if (this.dead) return;
    this.state = 'stagger';
    this.staggerTimer = durationSec;
    this.anim.play('stagger', { force: true, fallbackTexture: 'bear_body' });
    Juice.popText(this.scene, this.x, this.y - 78, 'STAGGERED!', { color: '#ffd24c' });
  }

  takeDamage(amount, isTrueExecution = false) {
    if (this.dead) return 0;
    let applied = Math.round(amount);

    if (isTrueExecution) {
      this.hp = 0;
      this.dead = true;
      return applied;
    }

    const nextHp = Math.max(1, this.hp - applied);
    applied = Math.max(0, this.hp - nextHp);
    this.hp = nextHp;

    if (this.hp <= 1) {
      this.undyingActive = true;
    }

    if (this.phase === 1 && this.hp <= this.maxHp * 0.5) {
      this.phase = 2;
      this.anim.play('phase2Roar', { force: true, fallbackTexture: 'bear_body' });
      Juice.shake(this.scene.cameras.main, 'thud');
      Juice.popText(this.scene, this.x, this.y - 84, 'HALO OVERDRIVE!', { color: '#ff4757' });
    }

    Juice.flashWhite(this.scene, this.body, 65);
    return applied;
  }

  whipChains(impulse = 0.85) {
    this.chains.forEach((c, idx) => {
      c.angVel += (idx % 2 === 0 ? 1 : -1) * impulse * 12;
    });
  }

  update(time, delta, targetPlayer, combatManager, arenaBounds) {
    if (this.dead) return;
    const dt = delta / 1000;

    if (this.slowTimer > 0) this.slowTimer = Math.max(0, this.slowTimer - dt);
    Object.keys(this.cooldowns).forEach((k) => {
      if (this.cooldowns[k] > 0) this.cooldowns[k] = Math.max(0, this.cooldowns[k] - dt);
    });

    this.updateProjectiles(dt, targetPlayer, combatManager);

    if (!this.aiEnabled || !targetPlayer || targetPlayer.dead) {
      this.syncParts(time, delta);
      return;
    }

    if (this.state === 'stagger') {
      this.staggerTimer -= dt;
      this.lastVx = 0;
      if (this.staggerTimer <= 0) {
        this.state = 'idle';
      }
      this.syncParts(time, delta);
      return;
    }

    if (this.state === 'windup' || this.state === 'attack') {
      this.syncParts(time, delta);
      return;
    }

    const dx = targetPlayer.x - this.x;
    const dy = targetPlayer.y - this.y;
    const dist = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    this.body.setFlipX(dx < 0);

    // Choose attack
    const windupMul = this.phase === 2 ? 0.8 : 1.0;

    if (this.phase === 2 && this.cooldowns.pulse <= 0 && dist < 210) {
      this.startMalicePulse(0.9 * windupMul, targetPlayer, combatManager);
    } else if (this.cooldowns.slam <= 0 && dist < 115) {
      this.startChainSlam(0.85 * windupMul, targetPlayer, combatManager);
    } else if (this.cooldowns.swipe <= 0 && dist < 78) {
      this.startSwipe(0.55 * windupMul, angle, targetPlayer, combatManager);
    } else if (this.cooldowns.charge <= 0 && dist >= 95 && dist <= 260) {
      this.startCharge(0.75 * windupMul, angle, targetPlayer, combatManager, arenaBounds);
    } else {
      // Stalk player
      const baseSpeed = this.phase === 2 ? 85 : 68;
      const speed = baseSpeed * (this.slowTimer > 0 ? 0.75 : 1);
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      this.lastVx = vx;
      this.lastVy = vy;
      this.body.x = Phaser.Math.Clamp(this.body.x + vx * dt, arenaBounds.left + 32, arenaBounds.right - 32);
      this.body.y = Phaser.Math.Clamp(this.body.y + vy * dt, arenaBounds.top + 32, arenaBounds.bottom - 20);
      this.anim.play('walk', { fallbackTexture: 'bear_body' });
    }

    this.syncParts(time, delta);
  }

  startSwipe(windupSec, angle, targetPlayer, combatManager) {
    this.state = 'windup';
    this.cooldowns.swipe = 2.4;
    this.lastVx = 0;
    const arcRad = Phaser.Math.DegToRad(150);
    this.effects.spawnGroundTelegraphArc(this.x, this.y, angle, 82, arcRad, windupSec * 1000);
    this.anim.play('swipe', { force: true, fallbackTexture: 'bear_body' });

    this.scene.time.delayedCall(windupSec * 1000, () => {
      if (this.dead || this.state === 'stagger') return;
      this.state = 'attack';
      this.whipChains(1.1);
      // Small lunge
      this.body.x += Math.cos(angle) * 14;
      this.body.y += Math.sin(angle) * 10;

      const dist = Math.hypot(targetPlayer.x - this.x, targetPlayer.y - this.y);
      const aToPlayer = Math.atan2(targetPlayer.y - this.y, targetPlayer.x - this.x);
      const diff = Math.abs(Phaser.Math.Angle.Wrap(aToPlayer - angle));
      if (dist <= 82 && diff <= arcRad / 2) {
        combatManager.damagePlayer(45, this);
      }

      this.scene.time.delayedCall(220, () => {
        if (this.state === 'attack') this.state = 'idle';
      });
    });
  }

  startCharge(windupSec, angle, targetPlayer, combatManager, arenaBounds) {
    this.state = 'windup';
    this.cooldowns.charge = 5.5;
    this.lastVx = 0;
    this.effects.spawnGroundTelegraphLane(this.x, this.y, angle, 240, 52, windupSec * 1000);
    this.anim.play('charge', { force: true, fallbackTexture: 'bear_body' });

    this.scene.time.delayedCall(windupSec * 1000, () => {
      if (this.dead || this.state === 'stagger') return;
      this.state = 'attack';
      this.whipChains(1.4);

      const speed = 310;
      const durationMs = (240 / speed) * 1000;
      const startX = this.x;
      const startY = this.y;
      let hitPlayer = false;

      const chargeTimer = this.scene.time.addEvent({
        delay: 16,
        loop: true,
        callback: () => {
          if (this.dead || this.state !== 'attack') {
            chargeTimer.remove(false);
            return;
          }
          const step = speed * 0.016;
          this.body.x += Math.cos(angle) * step;
          this.body.y += Math.sin(angle) * step;
          this.lastVx = Math.cos(angle) * speed;

          if (!hitPlayer && Math.hypot(targetPlayer.x - this.x, targetPlayer.y - this.y) < 38) {
            hitPlayer = true;
            combatManager.damagePlayer(65, this);
          }

          // Arena border pine collision -> 1.1s stagger
          if (
            this.body.x <= arenaBounds.left + 26 ||
            this.body.x >= arenaBounds.right - 26 ||
            this.body.y <= arenaBounds.top + 26 ||
            this.body.y >= arenaBounds.bottom - 18
          ) {
            this.body.x = Phaser.Math.Clamp(this.body.x, arenaBounds.left + 28, arenaBounds.right - 28);
            this.body.y = Phaser.Math.Clamp(this.body.y, arenaBounds.top + 28, arenaBounds.bottom - 20);
            chargeTimer.remove(false);
            Juice.shake(this.scene.cameras.main, 'thud');
            this.stagger(1.1);
            return;
          }

          if (Math.hypot(this.x - startX, this.y - startY) >= 240) {
            chargeTimer.remove(false);
            this.lastVx = 0;
            this.state = 'idle';
          }
        }
      });

      this.scene.time.delayedCall(durationMs + 60, () => {
        if (chargeTimer) chargeTimer.remove(false);
        if (this.state === 'attack') this.state = 'idle';
      });
    });
  }

  startChainSlam(windupSec, targetPlayer, combatManager) {
    this.state = 'windup';
    this.cooldowns.slam = 7.0;
    this.lastVx = 0;
    this.effects.spawnGroundTelegraphCircle(this.x, this.y, 115, windupSec * 1000);
    this.anim.play('slam', { force: true, fallbackTexture: 'bear_body' });

    this.scene.time.delayedCall(windupSec * 1000, () => {
      if (this.dead || this.state === 'stagger') return;
      this.state = 'attack';
      this.whipChains(1.6);
      Juice.shake(this.scene.cameras.main, 'thud');
      Juice.debrisBurst(this.scene, this.x, this.y, 12);
      this.effects.spawnShockRing(this.x, this.y, 115, COLORS.BEAR_RED_HIGHLIGHT, 280);

      const dist = Math.hypot(targetPlayer.x - this.x, targetPlayer.y - this.y);
      if (dist <= 115) {
        combatManager.damagePlayer(75, this);
      } else {
        // 4 diagonal chain lines (145px reach, 35 dmg)
        for (let i = 0; i < 4; i += 1) {
          const a = Math.PI / 4 + (Math.PI / 2) * i;
          this.effects.spawnLightningBolt(
            this.x,
            this.y - 8,
            this.x + Math.cos(a) * 145,
            this.y - 8 + Math.sin(a) * 145,
            COLORS.BEAR_RED_HIGHLIGHT,
            2,
            180
          );
        }
        if (dist <= 145) {
          combatManager.damagePlayer(35, this);
        }
      }

      this.scene.time.delayedCall(260, () => {
        if (this.state === 'attack') this.state = 'idle';
      });
    });
  }

  startMalicePulse(windupSec, targetPlayer, combatManager) {
    this.state = 'windup';
    this.cooldowns.pulse = 8.5;
    this.lastVx = 0;
    this.effects.spawnGroundTelegraphCircle(this.x, this.y, 70, windupSec * 1000);
    this.anim.play('haloPulse', { force: true, fallbackTexture: 'bear_body' });

    this.scene.time.delayedCall(windupSec * 1000, () => {
      if (this.dead || this.state === 'stagger') return;
      this.state = 'attack';

      if (Math.hypot(targetPlayer.x - this.x, targetPlayer.y - this.y) <= 70) {
        combatManager.damagePlayer(45, this);
      }

      // 6 angular red halo shards (190 px/s, 40 dmg each)
      for (let i = 0; i < 6; i += 1) {
        const a = (Math.PI * 2 * i) / 6;
        const shard = this.scene.add
          .rectangle(this.x, this.y - 28, 8, 8, 0xffffff)
          .setStrokeStyle(2, COLORS.BEAR_RED_HIGHLIGHT, 1)
          .setRotation(a + Math.PI / 4)
          .setDepth(DEPTH.VFX + 4);
        this.projectiles.push({
          sprite: shard,
          vx: Math.cos(a) * 190,
          vy: Math.sin(a) * 190,
          life: 2.2
        });
      }

      this.scene.time.delayedCall(240, () => {
        if (this.state === 'attack') this.state = 'idle';
      });
    });
  }

  updateProjectiles(dt, targetPlayer, combatManager) {
    for (let i = this.projectiles.length - 1; i >= 0; i -= 1) {
      const p = this.projectiles[i];
      p.life -= dt;
      p.sprite.x += p.vx * dt;
      p.sprite.y += p.vy * dt;
      p.sprite.rotation += 4 * dt;

      if (
        targetPlayer &&
        !targetPlayer.dead &&
        Math.hypot(targetPlayer.x - p.sprite.x, targetPlayer.y - 16 - p.sprite.y) < 16
      ) {
        combatManager.damagePlayer(40, this);
        p.sprite.destroy();
        this.projectiles.splice(i, 1);
        continue;
      }

      if (p.life <= 0) {
        p.sprite.destroy();
        this.projectiles.splice(i, 1);
      }
    }
  }

  executeRaijinSplit() {
    this.dead = true;
    this.aiEnabled = false;
    this.setStaticStacks(0);
    if (this.haloLight && this.lighting) {
      this.lighting.removeLight(this.haloLight);
      this.haloLight = null;
    }

    if (this.halo) {
      this.effects.spawnHaloShatter(this.halo.x, this.halo.y);
      this.halo.destroy();
    }
    if (this.haloGlow) this.haloGlow.destroy();

    const bx = this.body.x;
    const by = this.body.y;

    // Vertical split halves drifting apart
    const leftHalf = this.scene.add
      .sprite(bx - 6, by, this.body.texture.key)
      .setOrigin(0.5, 1.0)
      .setCrop(0, 0, this.body.width / 2, this.body.height)
      .setDepth(this.body.depth);
    const rightHalf = this.scene.add
      .sprite(bx + 6, by, this.body.texture.key)
      .setOrigin(0.5, 1.0)
      .setCrop(this.body.width / 2, 0, this.body.width / 2, this.body.height)
      .setDepth(this.body.depth);

    this.body.setVisible(false);
    this.shadow.setVisible(false);
    this.castShadow.setVisible(false);

    this.scene.tweens.add({
      targets: leftHalf,
      x: bx - 22,
      alpha: 0,
      duration: 900,
      ease: 'Quad.easeOut',
      onComplete: () => leftHalf.destroy()
    });
    this.scene.tweens.add({
      targets: rightHalf,
      x: bx + 22,
      alpha: 0,
      duration: 900,
      ease: 'Quad.easeOut',
      onComplete: () => rightHalf.destroy()
    });

    this.effects.spawnDarkDust(bx, by - 12, 28);

    // Chains fall empty
    this.chains.forEach((c) => {
      this.scene.tweens.add({
        targets: c.sprite,
        y: by - 4,
        alpha: 0,
        duration: 600,
        onComplete: () => c.sprite.destroy()
      });
    });

    // Embedded man crumbles into rising pale ash
    if (this.embeddedMan) {
      this.effects.spawnRisingPaleAsh(this.embeddedMan.x, this.embeddedMan.y + 8, 24);
      this.scene.tweens.add({
        targets: this.embeddedMan,
        alpha: 0,
        duration: 950,
        onComplete: () => this.embeddedMan.destroy()
      });
    }
  }

  destroy() {
    this.projectiles.forEach((p) => p.sprite.destroy());
    this.orbitSparks.forEach((s) => s.destroy());
    this.chains.forEach((c) => c.sprite.destroy());
    if (this.haloLight && this.lighting) this.lighting.removeLight(this.haloLight);
    if (this.anim) this.anim.destroy();
    if (this.body) this.body.destroy();
    if (this.embeddedMan) this.embeddedMan.destroy();
    if (this.halo) this.halo.destroy();
    if (this.haloGlow) this.haloGlow.destroy();
    if (this.shadow) this.shadow.destroy();
    if (this.castShadow) this.castShadow.destroy();
  }
}

