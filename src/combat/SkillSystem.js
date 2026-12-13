import { SoundManager } from '../audio/SoundManager.js';
import { COLORS, DEPTH } from '../config/constants.js';
import { Juice } from '../vfx/Juice.js';

/**
 * Seris's Skill Kit:
 * - Passives: Stormbrand Edge (5-stack Thunderburst) & Anchor Release (0-100 gauge -> golden form)
 * - Actives: Q Voltaic Lunge, E Arc Crescent, SPACE Tempest Ward (+ Perfect Counter)
 * - Ultimate: R Raijin (unlocked in Anchor Release at 100% Raijin Gauge)
 */
export class SkillSystem {
  constructor(scene, player, combat, lighting, effects, fx) {
    this.scene = scene;
    this.player = player;
    this.combat = combat;
    this.lighting = lighting;
    this.effects = effects;
    this.fx = fx;

    this.anchorGauge = 0;
    this.anchorActive = false;
    this.anchorTimer = 0;
    this.raijinGauge = 0;
    this.wardTimer = 0;

    this.cooldowns = { q: 0, e: 0, space: 0 };
    this.maxCooldowns = { q: 4.0, e: 6.0, space: 7.5 };
    this.projectiles = [];
  }

  getActiveCooldownMax(key) {
    const base = this.maxCooldowns[key];
    return this.anchorActive ? base * 0.7 : base;
  }

  addGauge(anchorAmt, raijinAmt) {
    if (!this.anchorActive) {
      this.anchorGauge = Math.min(100, this.anchorGauge + anchorAmt);
      if (this.anchorGauge >= 100) {
        this.activateAnchorRelease();
      }
    } else {
      this.raijinGauge = Math.min(100, this.raijinGauge + raijinAmt);
    }
  }

  refreshAnchor() {
    if (this.anchorActive) {
      this.anchorTimer = Math.max(this.anchorTimer, 10);
    }
  }

  activateAnchorRelease() {
    if (this.anchorActive) return;
    this.anchorActive = true;
    SoundManager.playAnchorRelease();
    this.anchorTimer = 20;
    this.raijinGauge = 0;
    this.player.setAnchorForm(true);
    if (this.lighting) this.lighting.flashLightning(0.85, '255, 220, 120');
    if (this.fx) this.fx.pulse('lightning', 1.1);
    Juice.zoomPunch(this.scene, this.scene.cameras.main, 0.2, 260);
    Juice.popText(this.scene, this.player.x, this.player.y - 44, 'ANCHOR RELEASE!', { color: '#f3e3a0' });
  }

  update(dt, bear, arenaBounds) {
    Object.keys(this.cooldowns).forEach((k) => {
      if (this.cooldowns[k] > 0) this.cooldowns[k] = Math.max(0, this.cooldowns[k] - dt);
    });

    if (this.wardTimer > 0) {
      this.wardTimer = Math.max(0, this.wardTimer - dt);
    }

    if (this.anchorActive) {
      this.anchorTimer -= dt;
    }

    // Update Arc Crescent projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i -= 1) {
      const p = this.projectiles[i];
      const stepX = p.vx * dt;
      const stepY = p.vy * dt;
      p.sprite.x += stepX;
      p.sprite.y += stepY;
      p.traveled += Math.hypot(stepX, stepY);

      if (!p.hit && bear && !bear.dead && Math.hypot(bear.x - p.sprite.x, bear.y - 24 - p.sprite.y) < 38) {
        p.hit = true;
        this.combat.damageBear(65, {
          staticGain: 1,
          anchorGain: 9,
          raijinGain: 10,
          color: this.anchorActive ? '#f3e3a0' : '#5ceeff',
          hitStopMs: 40
        });
        bear.applySlow(1.5);
      }

      if (p.traveled >= 220) {
        p.sprite.destroy();
        this.projectiles.splice(i, 1);
      }
    }
  }

  // Q / 1: Voltaic Lunge
  useVoltaicLunge(aimAngle, bear, arenaBounds) {
    if (this.cooldowns.q > 0) return false;
    this.cooldowns.q = this.getActiveCooldownMax('q');

    const color = this.anchorActive ? COLORS.ANCHOR_GOLD : COLORS.LIGHTNING_CYAN;
    const startX = this.player.x;
    const startY = this.player.y;
    const targetX = Phaser.Math.Clamp(startX + Math.cos(aimAngle) * 140, arenaBounds.left + 16, arenaBounds.right - 16);
    const targetY = Phaser.Math.Clamp(startY + Math.sin(aimAngle) * 140, arenaBounds.top + 20, arenaBounds.bottom - 14);

    this.player.invulnTimer = Math.max(this.player.invulnTimer, 0.18);
    this.player.playAnim('voltaicLunge', { force: true, dir: Math.cos(aimAngle) });
    Juice.afterimage(this.scene, this.player.sprite, { count: 5, ms: 25, tint: color });

    let hitBear = false;
    this.scene.tweens.add({
      targets: this.player.sprite,
      x: targetX,
      y: targetY,
      duration: 160,
      ease: 'Quad.easeOut',
      onUpdate: () => {
        this.player.syncPositionFromSprite();
        if (!hitBear && bear && !bear.dead && Math.hypot(bear.x - this.player.x, bear.y - this.player.y) < 46) {
          hitBear = true;
          this.combat.damageBear(85, {
            staticGain: 2,
            anchorGain: 15,
            raijinGain: 18,
            color: this.anchorActive ? '#f3e3a0' : '#5ceeff',
            hitStopMs: 50
          });
        }
      }
    });

    this.effects.spawnLightningBolt(startX, startY - 14, targetX, targetY - 14, color, 2.5, 220);
    SoundManager.playLightning();
    if (this.lighting) this.lighting.flashLightning(0.45, this.anchorActive ? '255, 220, 120' : '92, 238, 255');

    // Trail pop 0.25s later (35 base dmg)
    const midX = (startX + targetX) / 2;
    const midY = (startY + targetY) / 2;
    this.scene.time.delayedCall(250, () => {
      if (!bear || bear.dead) return;
      this.effects.spawnShockRing(midX, midY, 52, color, 180);
      if (Math.hypot(bear.x - midX, bear.y - midY) < 62) {
        this.combat.damageBear(35, {
          anchorGain: 4,
          raijinGain: 4,
          color: this.anchorActive ? '#f3e3a0' : '#5ceeff',
          hitStopMs: 0
        });
      }
    });
    return true;
  }

  // E / 2: Arc Crescent
  useArcCrescent(aimAngle, bear) {
    if (this.cooldowns.e > 0) return false;
    this.cooldowns.e = this.getActiveCooldownMax('e');

    const color = this.anchorActive ? COLORS.ANCHOR_GOLD : COLORS.LIGHTNING_CYAN;
    this.player.playAnim('arcCrescent', { force: true, dir: Math.cos(aimAngle) });
    this.player.swingSword(aimAngle);
    this.effects.spawnSlashArc(this.player.x, this.player.y - 14, aimAngle, 72, Phaser.Math.DegToRad(140), color, 180);

    if (bear && !bear.dead) {
      const dist = Math.hypot(bear.x - this.player.x, bear.y - this.player.y);
      const aToBear = Math.atan2(bear.y - this.player.y, bear.x - this.player.x);
      if (dist <= 78 && Math.abs(Phaser.Math.Angle.Wrap(aToBear - aimAngle)) <= Phaser.Math.DegToRad(75)) {
        this.combat.damageBear(70, {
          staticGain: 1,
          anchorGain: 9,
          raijinGain: 10,
          color: this.anchorActive ? '#f3e3a0' : '#5ceeff',
          hitStopMs: 60
        });
        bear.applySlow(1.5);
      }
    }

    // Launch crescent wave projectile (220px at 340 px/s)
    const wave = this.scene.add
      .arc(this.player.x, this.player.y - 14, 18, -50, 50, false, color, 0)
      .setStrokeStyle(4, color, 0.95)
      .setRotation(aimAngle)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(DEPTH.VFX + 4);

    this.projectiles.push({
      sprite: wave,
      vx: Math.cos(aimAngle) * 340,
      vy: Math.sin(aimAngle) * 340,
      traveled: 0,
      hit: false
    });
    return true;
  }

  // SPACE / 3: Tempest Ward
  useTempestWard(moveDirX, moveDirY, bear, arenaBounds) {
    if (this.cooldowns.space > 0) return false;
    this.cooldowns.space = this.getActiveCooldownMax('space');

    const color = this.anchorActive ? COLORS.ANCHOR_GOLD : COLORS.LIGHTNING_CYAN;
    const angle = (moveDirX !== 0 || moveDirY !== 0)
      ? Math.atan2(moveDirY, moveDirX)
      : (this.player.sprite.flipX ? Math.PI : 0);

    const tx = Phaser.Math.Clamp(this.player.x + Math.cos(angle) * 60, arenaBounds.left + 16, arenaBounds.right - 16);
    const ty = Phaser.Math.Clamp(this.player.y + Math.sin(angle) * 60, arenaBounds.top + 20, arenaBounds.bottom - 14);
    this.player.setPosition(tx, ty);
    this.wardTimer = 0.45;
    this.player.invulnTimer = Math.max(this.player.invulnTimer, 0.45);
    this.player.playAnim('tempestWard', { force: true });

    const shield = this.scene.add
      .circle(tx, ty - 14, 24, color, 0.14)
      .setStrokeStyle(2, 0xffffff, 0.85)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(DEPTH.VFX + 5);

    this.scene.tweens.add({
      targets: shield,
      alpha: 0,
      scale: 1.2,
      duration: 450,
      onUpdate: () => shield.setPosition(this.player.x, this.player.y - 14),
      onComplete: () => shield.destroy()
    });

    // 60 dmg shock pulse
    if (bear && !bear.dead && Math.hypot(bear.x - tx, bear.y - ty) <= 68) {
      this.combat.damageBear(60, {
        staticGain: 1,
        anchorGain: 8,
        raijinGain: 8,
        color: this.anchorActive ? '#f3e3a0' : '#5ceeff',
        hitStopMs: 40
      });
    }
    return true;
  }

  triggerPerfectCounter(bear) {
    this.wardTimer = 0;
    this.cooldowns.space *= 0.5; // Refund 50% cooldown
    SoundManager.playCounter();

    if (this.lighting) this.lighting.flashLightning(1.0, '200, 248, 255');
    if (this.fx) this.fx.pulse('lightning', 1.3);
    Juice.popText(this.scene, this.player.x, this.player.y - 42, 'PERFECT COUNTER!', { color: '#ffffff' });

    if (bear && !bear.dead) {
      this.effects.spawnLightningBolt(bear.x, bear.y - 260, bear.x, bear.y - 16, COLORS.LIGHTNING_CYAN, 4, 280);
      this.combat.damageBear(160, {
        staticGain: 3,
        anchorGain: 30,
        raijinGain: 35,
        color: '#c9faff',
        hitStopMs: 80
      });
      bear.stagger(1.0);
    }
  }

  canUseRaijin() {
    return this.anchorActive && this.raijinGauge >= 100;
  }

  destroy() {
    this.projectiles.forEach((p) => p.sprite.destroy());
    this.projectiles = [];
  }
}

