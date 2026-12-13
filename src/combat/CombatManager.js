import { SoundManager } from '../audio/SoundManager.js';
import { COLORS } from '../config/constants.js';
import { Juice } from '../vfx/Juice.js';

/**
 * Handles hitboxes, damage application, Stormbrand Edge Thunderbursts,
 * hit-stop, floating damage numbers, and Tempest Ward Perfect Counter detection.
 */
export class CombatManager {
  constructor(scene, lighting, effects, fx, timeScale) {
    this.scene = scene;
    this.lighting = lighting;
    this.effects = effects;
    this.fx = fx;
    this.timeScale = timeScale;
    this.player = null;
    this.bear = null;
  }

  register(player, bear) {
    this.player = player;
    this.bear = bear;
  }

  damageBear(baseDamage, {
    staticGain = 0,
    anchorGain = 0,
    raijinGain = 0,
    color = '#ffffff',
    hitStopMs = 60,
    isTrueExecution = false
  } = {}) {
    if (!this.bear || this.bear.dead) return 0;

    const skills = this.player?.skills;
    const inAnchor = Boolean(skills?.anchorActive);
    const dmgMul = inAnchor && !isTrueExecution ? 1.35 : 1.0;
    const finalDmg = isTrueExecution ? baseDamage : Math.round(baseDamage * dmgMul);

    // Check Stormbrand Edge 5-stack Thunderburst BEFORE adding new stacks
    if (!isTrueExecution && this.bear.staticStacks >= 5) {
      this.bear.setStaticStacks(0);
      const burstDmg = inAnchor ? 122 : 90;
      SoundManager.playLightning();
      this.bear.takeDamage(burstDmg, false);
      const burstColor = inAnchor ? COLORS.ANCHOR_GOLD : COLORS.LIGHTNING_CYAN;
      this.effects.spawnThunderburst(this.bear.x, this.bear.y - 24, 95, burstColor);
      if (this.lighting) {
        this.lighting.flashLightning(0.6, inAnchor ? '255, 215, 110' : '120, 235, 255');
      }
      if (this.fx) this.fx.pulse('lightning', 0.9);
      Juice.popText(this.scene, this.bear.x, this.bear.y - 72, `${burstDmg}!`, {
        color: inAnchor ? '#f3e3a0' : '#5ceeff'
      });
      if (skills) {
        skills.addGauge(inAnchor ? 0 : 18, inAnchor ? 16 : 0);
      }
    }

    const applied = this.bear.takeDamage(finalDmg, isTrueExecution);
    if (!isTrueExecution) {
      SoundManager.playHit();
      Juice.popText(
        this.scene,
        this.bear.x + Phaser.Math.Between(-12, 12),
        this.bear.y - 54,
        finalDmg,
        { color }
      );
      if (hitStopMs > 0 && this.timeScale) {
        Juice.hitStop(this.timeScale, hitStopMs);
      }
      Juice.shake(this.scene.cameras.main, 'tick');
    }

    if (staticGain > 0 && !isTrueExecution) {
      this.bear.setStaticStacks(this.bear.staticStacks + staticGain);
    }

    if (skills && !isTrueExecution) {
      skills.addGauge(inAnchor ? 0 : anchorGain, inAnchor ? raijinGain : 0);
      if (inAnchor) skills.refreshAnchor();
    }

    return applied;
  }

  damagePlayer(amount, source) {
    if (!this.player || this.player.dead) return;

    // Tempest Ward Perfect Counter check!
    if (this.player.skills && this.player.skills.wardTimer > 0) {
      this.player.skills.triggerPerfectCounter(this.bear);
      return;
    }

    if (this.player.invulnTimer > 0) return;

    this.player.takeDamage(amount, source);
  }
}

