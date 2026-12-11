import { DEPTH } from '../config/constants.js';
import { DepthManager } from '../gfx/DepthManager.js';

/**
 * Base 2.5D Actor wrapper with ground shadow and automatic Y-sorting.
 * Tracks canonical anchor coordinates so rapid dialogue skips never cause position drift.
 */
export class Actor {
  constructor(scene, x, y, textureKey, options = {}) {
    this.scene = scene;
    this.anchorX = x;
    this.anchorY = y;
    this.nudgeTween = null;

    this.shadow = scene.add
      .image(x, y - 1, 'actor_shadow')
      .setDepth(DEPTH.SHADOW)
      .setAlpha(options.shadowAlpha ?? 0.55)
      .setScale(options.shadowScale ?? 1);

    this.sprite = scene.add.sprite(x, y, textureKey);
    DepthManager.prepareUpright(this.sprite, options.depthOffsetY ?? 0);

    // Subtle idle breathing tween so characters feel alive during dialogue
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
    DepthManager.sort(this.sprite);
    return this;
  }

  setTexture(textureKey) {
    this.sprite.setTexture(textureKey);
    this.sprite.setOrigin(0.5, 1.0);
    DepthManager.sort(this.sprite);
    return this;
  }

  walkTo(x, y, duration = 450) {
    if (this.nudgeTween) {
      this.nudgeTween.stop();
      this.nudgeTween = null;
    }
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
    if (this.shadow) this.shadow.destroy();
    if (this.sprite) this.sprite.destroy();
  }
}
