import { ASSET_MANIFEST } from '../config/assetManifest.js';
import { DEPTH } from '../config/constants.js';
import { DepthManager } from '../gfx/DepthManager.js';
import { LightingSystem } from '../gfx/LightingSystem.js';
import { AnimController } from './AnimController.js';

/**
 * Base 2.5D Actor wrapper with contact shadow, cast shadow (skewed away from dominant light),
 * Light2D support, Y-sorting, and AnimController state machine.
 */
export class Actor {
  constructor(scene, x, y, textureKey, options = {}) {
    this.scene = scene;
    this.anchorX = x;
    this.anchorY = y;
    this.nudgeTween = null;
    this.entityKey = options.entityKey ?? textureKey;

    const manifestEntry = ASSET_MANIFEST[this.entityKey] ?? null;
    const initialTexture = (manifestEntry?.path && scene.textures.exists(this.entityKey))
      ? this.entityKey
      : textureKey;

    // Contact shadow (MULTIPLY blend, alpha ~0.5)
    this.shadow = scene.add
      .image(x, y - 1, 'actor_shadow')
      .setDepth(DEPTH.SHADOW)
      .setAlpha(options.shadowAlpha ?? 0.5)
      .setScale(options.shadowScale ?? 1)
      .setBlendMode(Phaser.BlendModes.MULTIPLY);

    // Cast shadow from dominant light (unlit, tinted dark, inverted & skewed)
    this.castShadow = scene.add
      .sprite(x, y, initialTexture)
      .setOrigin(manifestEntry?.pivot?.[0] ?? 0.5, manifestEntry?.pivot?.[1] ?? 1.0)
      .setTintFill(0x050713)
      .setAlpha(options.castShadowAlpha ?? 0.28)
      .setScale(1, -0.42)
      .setDepth(DEPTH.SHADOW + 1)
      .setBlendMode(Phaser.BlendModes.MULTIPLY);

    this.sprite = scene.add.sprite(x, y, initialTexture);
    LightingSystem.setLit(this.sprite, options.lit !== false);
    DepthManager.prepareUpright(this.sprite, {
      sortOffset: options.depthOffsetY ?? 0
    });
    if (manifestEntry?.pivot) {
      this.sprite.setOrigin(manifestEntry.pivot[0], manifestEntry.pivot[1]);
    }

    this.anim = new AnimController(scene, this.sprite, this.entityKey, manifestEntry);

    // Subtle idle breathing tween when using static placeholders
    if (options.breathe !== false) {
      this.breatheTween = scene.tweens.add({
        targets: this.sprite,
        scaleY: 1.03,
        duration: 1350 + Math.random() * 250,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }
  }

  get x() {
    return this.anchorX;
  }

  get y() {
    return this.anchorY;
  }

  setPosition(x, y) {
    if (this.nudgeTween) {
      this.nudgeTween.stop();
      this.nudgeTween = null;
    }
    this.anchorX = x;
    this.anchorY = y;
    this.sprite.setPosition(x, y);
    this.shadow.setPosition(x, y - 1);
    this.castShadow.setPosition(x, y);
    DepthManager.sort(this.sprite);
    return this;
  }

  setTexture(textureKey) {
    // Keep active spritesheet when a legacy placeholder key is passed
    if (ASSET_MANIFEST[this.entityKey]?.path && !ASSET_MANIFEST[textureKey]?.path) {
      return this;
    }
    this.sprite.setTexture(textureKey);
    this.sprite.setOrigin(0.5, 1.0);
    this.castShadow.setTexture(textureKey);
    this.castShadow.setOrigin(0.5, 1.0);
    DepthManager.sort(this.sprite);
    return this;
  }

  playAnim(state, options = {}) {
    const played = this.anim.play(state, options);
    if (played && this.breatheTween) {
      this.breatheTween.pause();
    }
    return played;
  }

  updateShadow(lightX, lightY, lightRadius = 230) {
    if (!this.castShadow || !this.sprite) return;
    this.castShadow.setPosition(this.sprite.x, this.sprite.y);
    this.castShadow.setFlipX(this.sprite.flipX);

    if (this.castShadow.texture.key !== this.sprite.texture.key) {
      this.castShadow.setTexture(this.sprite.texture.key, this.sprite.frame.name);
    } else if (this.castShadow.frame.name !== this.sprite.frame.name) {
      this.castShadow.setFrame(this.sprite.frame.name);
    }

    const dx = this.sprite.x - lightX;
    const dy = this.sprite.y - lightY;
    const dist = Math.hypot(dx, dy);
    const falloff = Math.max(0.08, 1 - dist / (lightRadius * 1.15));

    // Skew shadow away from dominant light source
    const skewX = Phaser.Math.Clamp(dx / 95, -0.75, 0.75);
    if (this.castShadow.setSkew) {
      this.castShadow.setSkew(skewX, 0);
    }
    const lenScale = Phaser.Math.Clamp(0.34 + (dist / 260) * 0.22, 0.34, 0.56);
    this.castShadow.setScale(1, -lenScale);
    this.castShadow.setAlpha(0.36 * falloff);
  }

  walkTo(x, y, duration = 450) {
    if (this.nudgeTween) {
      this.nudgeTween.stop();
      this.nudgeTween = null;
    }
    const dx = x - this.anchorX;
    this.anim.setFacingFromVector(dx);
    this.anchorX = x;
    this.anchorY = y;

    return new Promise((resolve) => {
      this.scene.tweens.add({
        targets: this.sprite,
        x,
        y,
        duration,
        ease: 'Quad.easeInOut',
        onUpdate: () => {
          this.shadow.setPosition(this.sprite.x, this.sprite.y - 1);
          this.castShadow.setPosition(this.sprite.x, this.sprite.y);
          DepthManager.sort(this.sprite);
        },
        onComplete: () => {
          DepthManager.sort(this.sprite);
          resolve();
        }
      });
    });
  }

  nudge(dx = 2, duration = 90) {
    if (this.nudgeTween) {
      this.nudgeTween.stop();
      this.nudgeTween = null;
    }
    this.sprite.x = this.anchorX;
    this.nudgeTween = this.scene.tweens.add({
      targets: this.sprite,
      x: this.anchorX + dx,
      duration,
      yoyo: true,
      repeat: 1,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        this.sprite.x = this.anchorX;
        this.nudgeTween = null;
      }
    });
  }

  destroy() {
    if (this.nudgeTween) this.nudgeTween.stop();
    if (this.breatheTween) this.breatheTween.stop();
    if (this.anim) this.anim.destroy();
    if (this.shadow) this.shadow.destroy();
    if (this.castShadow) this.castShadow.destroy();
    if (this.sprite) this.sprite.destroy();
  }
}
