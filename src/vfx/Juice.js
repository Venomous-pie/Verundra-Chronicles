import { COLORS, DEPTH, WORLD_ZOOM } from '../config/constants.js';

const SHAKE_PRESETS = {
  tick: { duration: 140, intensity: 0.0022 },
  thud: { duration: 240, intensity: 0.0055 },
  blast: { duration: 520, intensity: 0.012 },
  rumble: { duration: 420, intensity: 0.0025 }
};

/**
 * Procedural "Juice" library for tactile feedback even when sprite frames are sparse.
 */
export class Juice {
  static squashStretch(scene, obj, { x = 1.15, y = 0.85, ms = 110 } = {}) {
    if (!obj || !obj.active) return;
    const baseX = obj.scaleX || 1;
    const baseY = obj.scaleY || 1;
    scene.tweens.add({
      targets: obj,
      scaleX: baseX * x,
      scaleY: baseY * y,
      duration: ms,
      yoyo: true,
      ease: 'Quad.easeOut'
    });
  }

  static anticipationPull(scene, obj, dx = -3, ms = 75) {
    if (!obj || !obj.active) return;
    scene.tweens.add({
      targets: obj,
      x: obj.x + dx,
      duration: ms,
      yoyo: true,
      ease: 'Sine.easeInOut'
    });
  }

  static recoil(scene, obj, dx = 3, ms = 90) {
    if (!obj || !obj.active) return;
    scene.tweens.add({
      targets: obj,
      x: obj.x + dx,
      duration: ms,
      yoyo: true,
      ease: 'Quad.easeOut'
    });
  }

  static flashWhite(scene, sprite, ms = 70) {
    if (!sprite || !sprite.active) return;
    sprite.setTintFill(0xffffff);
    scene.time.delayedCall(ms, () => {
      if (sprite && sprite.active) sprite.clearTint();
    });
  }

  static afterimage(scene, sprite, { count = 4, ms = 25, tint = COLORS.LIGHTNING_CYAN } = {}) {
    if (!sprite || !sprite.active) return;
    for (let i = 0; i < count; i += 1) {
      scene.time.delayedCall(i * ms, () => {
        if (!sprite || !sprite.active) return;
        const ghost = scene.add
          .sprite(sprite.x, sprite.y, sprite.texture.key, sprite.frame.name)
          .setOrigin(sprite.originX, sprite.originY)
          .setFlipX(sprite.flipX)
          .setTint(tint)
          .setAlpha(0.55)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(sprite.depth - 1);

        scene.tweens.add({
          targets: ghost,
          alpha: 0,
          duration: 160,
          ease: 'Quad.easeOut',
          onComplete: () => ghost.destroy()
        });
      });
    }
  }

  static shake(camera, preset = 'tick') {
    if (!camera) return;
    const cfg = SHAKE_PRESETS[preset] ?? SHAKE_PRESETS.tick;
    camera.shake(cfg.duration, cfg.intensity);
  }

  static hitStop(timeScaleCtrl, ms = 60) {
    if (timeScaleCtrl) {
      timeScaleCtrl.hitStop(ms);
    }
  }

  static zoomPunch(scene, camera, amt = 0.25, duration = 220) {
    if (!camera) return;
    const baseZoom = WORLD_ZOOM;
    camera.setZoom(baseZoom + amt);
    scene.tweens.add({
      targets: camera,
      zoom: baseZoom,
      duration,
      ease: 'Quad.easeOut'
    });
  }

  static dustPuff(scene, x, y, count = 5) {
    for (let i = 0; i < count; i += 1) {
      const puff = scene.add
        .image(x + Phaser.Math.Between(-5, 5), y + Phaser.Math.Between(-3, 2), 'spark_particle')
        .setScale(Phaser.Math.FloatBetween(0.7, 1.3))
        .setTint(0x9fb4eb)
        .setAlpha(0.45)
        .setDepth(DEPTH.VFX);

      scene.tweens.add({
        targets: puff,
        x: puff.x + Phaser.Math.Between(-10, 10),
        y: puff.y - Phaser.Math.Between(6, 14),
        alpha: 0,
        scale: 0.2,
        duration: Phaser.Math.Between(260, 440),
        ease: 'Quad.easeOut',
        onComplete: () => puff.destroy()
      });
    }
  }

  static debrisBurst(scene, x, y, n = 14) {
    for (let i = 0; i < n; i += 1) {
      const chip = scene.add
        .rectangle(x, y, Phaser.Math.Between(2, 4), Phaser.Math.Between(2, 3), 0x6e4c34)
        .setDepth(DEPTH.VFX);

      const vx = Phaser.Math.Between(-48, 48);
      const vy = Phaser.Math.Between(-36, 22);
      scene.tweens.add({
        targets: chip,
        x: x + vx,
        y: y + vy,
        angle: Phaser.Math.Between(-180, 180),
        alpha: 0,
        duration: Phaser.Math.Between(360, 620),
        ease: 'Quad.easeOut',
        onComplete: () => chip.destroy()
      });
    }
  }

  static emberBurst(scene, x, y, count = 7, windX = 0) {
    for (let i = 0; i < count; i += 1) {
      const startX = x + Phaser.Math.Between(-6, 6);
      const startY = y - 10;
      const ember = scene.add
        .image(startX, startY, 'spark_particle')
        .setScale(count > 1 ? 0.65 : 0.48)
        .setTint(Math.random() > 0.35 ? COLORS.FIRE_WARM : COLORS.FIRE_CORE)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(DEPTH.VFX);

      const driftX = windX !== 0
        ? Phaser.Math.Between(windX * 0.7, windX * 1.3)
        : Phaser.Math.Between(-12, 12);

      scene.tweens.add({
        targets: ember,
        x: startX + driftX,
        y: startY - Phaser.Math.Between(18, 38),
        alpha: 0,
        duration: Phaser.Math.Between(650, 1150),
        ease: 'Sine.easeOut',
        onComplete: () => ember.destroy()
      });
    }
  }

  static popText(scene, x, y, str, { color = '#ffffff' } = {}) {
    const txt = scene.add
      .text(x, y, String(str), {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color,
        stroke: '#050713',
        strokeThickness: 3
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.VFX + 10);

    scene.tweens.add({
      targets: txt,
      y: y - 16,
      alpha: 0,
      duration: 520,
      ease: 'Quad.easeOut',
      onComplete: () => txt.destroy()
    });
  }
}

