import Phaser from 'phaser';
import { SoundManager } from '../audio/SoundManager.js';
import { COLORS, DEPTH } from '../config/constants.js';
import { DepthManager } from '../gfx/DepthManager.js';
import { Juice } from '../vfx/Juice.js';
import { Actor } from './Actor.js';
import { SkillSystem } from '../combat/SkillSystem.js';

/**
 * Playable Captain Seris Vaelen (Scene 4 Boss Fight).
 * 8-directional movement, 3-hit basic sword combo, separate rotating sword sprite,
 * Stormbrand speed scaling, Anchor Release golden light aura, and skill bindings.
 */
export class DarkElfPlayer extends Actor {
  constructor(scene, x, y, lighting, combat, effects, fx) {
    super(scene, x, y, 'seris_combat', {
      entityKey: 'seris',
      shadowScale: 0.95,
      breathe: false
    });

    this.lighting = lighting;
    this.combat = combat;
    this.effects = effects;
    this.fx = fx;

    this.maxHp = 500;
    this.hp = 500;
    this.dead = false;
    this.inputEnabled = false;
    this.invulnTimer = 0;

    this.comboStep = 0;
    this.comboTimer = 0;
    this.attackLockTimer = 0;

    // Separate sword sprite attached to hand (Soul Knight style)
    this.sword = scene.add
      .rectangle(x + 8, y - 14, 18, 3, COLORS.LIGHTNING_CYAN)
      .setOrigin(0.1, 0.5)
      .setStrokeStyle(1, 0xffffff, 0.9)
      .setDepth(this.sprite.depth + 2);

    this.anchorLight = null;
    this.skills = new SkillSystem(scene, this, combat, lighting, effects, fx);

    this.keys = scene.input.keyboard.addKeys({
      w: Phaser.Input.Keyboard.KeyCodes.W,
      a: Phaser.Input.Keyboard.KeyCodes.A,
      s: Phaser.Input.Keyboard.KeyCodes.S,
      d: Phaser.Input.Keyboard.KeyCodes.D,
      up: Phaser.Input.Keyboard.KeyCodes.UP,
      left: Phaser.Input.Keyboard.KeyCodes.LEFT,
      down: Phaser.Input.Keyboard.KeyCodes.DOWN,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      j: Phaser.Input.Keyboard.KeyCodes.J,
      q: Phaser.Input.Keyboard.KeyCodes.Q,
      one: Phaser.Input.Keyboard.KeyCodes.ONE,
      e: Phaser.Input.Keyboard.KeyCodes.E,
      two: Phaser.Input.Keyboard.KeyCodes.TWO,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      three: Phaser.Input.Keyboard.KeyCodes.THREE,
      r: Phaser.Input.Keyboard.KeyCodes.R,
      four: Phaser.Input.Keyboard.KeyCodes.FOUR
    });

    scene.input.on('pointerdown', (ptr) => {
      if (this.inputEnabled && !this.dead && ptr.leftButtonDown()) {
        this.tryBasicAttack(this.currentBear);
      }
    });
  }

  setAnchorForm(active) {
    if (active) {
      this.setTexture('seris_anchor');
      this.sword.setFillStyle(COLORS.ANCHOR_GOLD);
      if (this.lighting && !this.anchorLight) {
        this.anchorLight = this.lighting.addLight({
          target: this.sprite,
          offsetY: -16,
          radius: 180,
          intensity: 1.65,
          color: COLORS.ANCHOR_GOLD,
          tint: '222, 198, 147',
          tintAlpha: 0.24,
          flicker: 2
        });
      }
    }
  }

  syncPositionFromSprite() {
    this.anchorX = this.sprite.x;
    this.anchorY = this.sprite.y;
    this.shadow.setPosition(this.sprite.x, this.sprite.y - 1);
    this.castShadow.setPosition(this.sprite.x, this.sprite.y);
    DepthManager.sort(this.sprite);
  }

  getAimAngle(bear) {
    const ptr = this.scene.input.activePointer;
    if (ptr && (ptr.x !== 0 || ptr.y !== 0)) {
      const worldPt = this.scene.cameras.main.getWorldPoint(ptr.x, ptr.y);
      return Math.atan2(worldPt.y - (this.y - 14), worldPt.x - this.x);
    }
    if (bear && !bear.dead) {
      return Math.atan2(bear.y - this.y, bear.x - this.x);
    }
    return this.sprite.flipX ? Math.PI : 0;
  }

  swingSword(angle) {
    if (!this.sword) return;
    this.scene.tweens.killTweensOf(this.sword);
    this.sword.setRotation(angle - 0.9);
    this.scene.tweens.add({
      targets: this.sword,
      rotation: angle + 1.1,
      duration: 85,
      ease: 'Quad.easeOut',
      onComplete: () => {
        if (this.sword && this.sword.active) {
          this.sword.setRotation(this.sprite.flipX ? Math.PI - 0.35 : 0.35);
        }
      }
    });
  }

  tryBasicAttack(bear) {
    if (this.attackLockTimer > 0 || this.dead) return;

    const specs = [
      { dmg: 28, reach: 52, rec: 0.26, staticGain: 0, clip: 'attack1' },
      { dmg: 32, reach: 54, rec: 0.26, staticGain: 0, clip: 'attack2' },
      { dmg: 48, reach: 62, rec: 0.36, staticGain: 1, clip: 'attack3' }
    ];
    const spec = specs[this.comboStep];
    this.comboStep = (this.comboStep + 1) % 3;
    this.comboTimer = 0.85;
    this.attackLockTimer = spec.rec;

    const angle = this.getAimAngle(bear);
    const dirX = Math.cos(angle);
    this.playAnim(spec.clip, { force: true, dir: dirX });
    this.swingSword(angle);
    SoundManager.playSlash();

    // Body lunge 3px
    this.setPosition(this.x + dirX * 3, this.y + Math.sin(angle) * 2);

    const arcColor = this.skills.anchorActive ? COLORS.ANCHOR_GOLD : COLORS.LIGHTNING_CYAN;
    this.effects.spawnSlashArc(this.x, this.y - 14, angle, spec.reach, 1.85, arcColor, 130);

    if (spec.staticGain > 0 && this.lighting) {
      this.lighting.flashLightning(0.28, this.skills.anchorActive ? '255, 220, 120' : '92, 238, 255');
    }

    if (bear && !bear.dead) {
      const dist = Math.hypot(bear.x - this.x, bear.y - this.y);
      if (dist <= spec.reach + 18) {
        this.combat.damageBear(spec.dmg, {
          staticGain: spec.staticGain,
          anchorGain: 5,
          raijinGain: 4,
          color: this.skills.anchorActive ? '#f3e3a0' : '#c9faff',
          hitStopMs: spec.staticGain > 0 ? 60 : 40
        });
      }
    }
  }

  takeDamage(amount) {
    if (this.dead || this.invulnTimer > 0) return;
    this.hp = Math.max(0, this.hp - amount);
    this.invulnTimer = 0.55;
    Juice.flashWhite(this.scene, this.sprite, 90);
    Juice.shake(this.scene.cameras.main, 'thud');
    Juice.popText(this.scene, this.x, this.y - 36, `-${amount}`, { color: '#ff4757' });

    if (this.hp <= 0) {
      this.dead = true;
      this.inputEnabled = false;
      this.scene.events.emit('player:died');
    }
  }

  update(time, delta, bear, arenaBounds, onRaijin) {
    this.currentBear = bear;
    if (this.dead) return;
    const dt = delta / 1000;

    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.attackLockTimer > 0) this.attackLockTimer = Math.max(0, this.attackLockTimer - dt);
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.comboStep = 0;
    }

    this.skills.update(dt, bear, arenaBounds);

    if (this.inputEnabled) {
      let mx = 0;
      let my = 0;
      if (this.keys.a.isDown || this.keys.left.isDown) mx -= 1;
      if (this.keys.d.isDown || this.keys.right.isDown) mx += 1;
      if (this.keys.w.isDown || this.keys.up.isDown) my -= 1;
      if (this.keys.s.isDown || this.keys.down.isDown) my += 1;

      if (mx !== 0 || my !== 0) {
        const len = Math.hypot(mx, my);
        mx /= len;
        my /= len;

        const baseSpeed = this.skills.anchorActive ? 174 : 145;
        const staticBonus = 1 + (bear ? bear.staticStacks * 0.04 : 0);
        const speed = baseSpeed * staticBonus;

        const nx = Phaser.Math.Clamp(this.x + mx * speed * dt, arenaBounds.left + 14, arenaBounds.right - 14);
        const ny = Phaser.Math.Clamp(this.y + my * speed * dt, arenaBounds.top + 18, arenaBounds.bottom - 12);
        this.setPosition(nx, ny);

        if (this.attackLockTimer <= 0) {
          this.playAnim('run', { dir: mx, fallbackTexture: this.skills.anchorActive ? 'seris_anchor' : 'seris_combat' });
        }
      } else if (this.attackLockTimer <= 0) {
        this.playAnim('idle', { fallbackTexture: this.skills.anchorActive ? 'seris_anchor' : 'seris_combat' });
      }

      const aim = this.getAimAngle(bear);
      if (Phaser.Input.Keyboard.JustDown(this.keys.j)) {
        this.tryBasicAttack(bear);
      }
      if (Phaser.Input.Keyboard.JustDown(this.keys.q) || Phaser.Input.Keyboard.JustDown(this.keys.one)) {
        this.skills.useVoltaicLunge(aim, bear, arenaBounds);
      }
      if (Phaser.Input.Keyboard.JustDown(this.keys.e) || Phaser.Input.Keyboard.JustDown(this.keys.two)) {
        this.skills.useArcCrescent(aim, bear);
      }
      if (Phaser.Input.Keyboard.JustDown(this.keys.space) || Phaser.Input.Keyboard.JustDown(this.keys.three)) {
        this.skills.useTempestWard(mx, my, bear, arenaBounds);
      }
      if ((Phaser.Input.Keyboard.JustDown(this.keys.r) || Phaser.Input.Keyboard.JustDown(this.keys.four)) && this.skills.canUseRaijin()) {
        if (onRaijin) onRaijin();
      }
    }

    if (this.sword) {
      const handX = this.sprite.flipX ? -7 : 7;
      this.sword.setPosition(this.x + handX, this.y - 13).setDepth(this.sprite.depth + 2);
    }
  }

  destroy() {
    if (this.anchorLight && this.lighting) this.lighting.removeLight(this.anchorLight);
    if (this.sword) this.sword.destroy();
    if (this.skills) this.skills.destroy();
    super.destroy();
  }
}

