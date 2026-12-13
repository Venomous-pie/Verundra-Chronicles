import Phaser from 'phaser';
import { COLORS, DEPTH } from '../config/constants.js';

/**
 * Procedural VFX Manager:
 * Midpoint-displaced lightning bolts, additive slash arcs, thunderbursts,
 * pulsing red ground telegraphs, Raijin convergence/blink-slash, halo shatter,
 * bear dark dust, and rising pale ash.
 */
export class EffectsManager {
  constructor(scene) {
    this.scene = scene;
  }

  spawnLightningBolt(x1, y1, x2, y2, color = COLORS.LIGHTNING_CYAN, thickness = 2, duration = 160) {
    const g = this.scene.add.graphics().setDepth(DEPTH.VFX + 4);
    g.setBlendMode(Phaser.BlendModes.ADD);

    const points = [{ x: x1, y: y1 }, { x: x2, y: y2 }];
    let segments = points;
    let disp = Math.max(8, Math.hypot(x2 - x1, y2 - y1) * 0.16);

    for (let iter = 0; iter < 3; iter += 1) {
      const next = [segments[0]];
      for (let i = 0; i < segments.length - 1; i += 1) {
        const a = segments[i];
        const b = segments[i + 1];
        const mx = (a.x + b.x) / 2 + Phaser.Math.FloatBetween(-disp, disp);
        const my = (a.y + b.y) / 2 + Phaser.Math.FloatBetween(-disp, disp);
        next.push({ x: mx, y: my }, b);
      }
      segments = next;
      disp *= 0.52;
    }

    // Outer colored glow
    g.lineStyle(thickness * 2.4, color, 0.55);
    g.beginPath();
    g.moveTo(segments[0].x, segments[0].y);
    for (let i = 1; i < segments.length; i += 1) g.lineTo(segments[i].x, segments[i].y);
    g.strokePath();

    // Inner white core
    g.lineStyle(Math.max(1, thickness * 0.9), 0xffffff, 0.95);
    g.beginPath();
    g.moveTo(segments[0].x, segments[0].y);
    for (let i = 1; i < segments.length; i += 1) g.lineTo(segments[i].x, segments[i].y);
    g.strokePath();

    this.scene.tweens.add({
      targets: g,
      alpha: 0,
      duration,
      ease: 'Quad.easeOut',
      onComplete: () => g.destroy()
    });
    return g;
  }

  spawnSlashArc(x, y, angle, radius = 54, arcRad = 1.6, color = COLORS.LIGHTNING_CYAN, duration = 150) {
    const g = this.scene.add.graphics().setDepth(DEPTH.VFX + 2);
    g.setBlendMode(Phaser.BlendModes.ADD);

    const start = angle - arcRad / 2;
    const end = angle + arcRad / 2;

    g.lineStyle(8, color, 0.55);
    g.beginPath();
    g.arc(x, y, radius * 0.85, start, end, false);
    g.strokePath();

    g.lineStyle(3, 0xffffff, 0.95);
    g.beginPath();
    g.arc(x, y, radius * 0.88, start + 0.08, end - 0.08, false);
    g.strokePath();

    this.scene.tweens.add({
      targets: g,
      alpha: 0,
      scaleX: 1.08,
      scaleY: 1.08,
      duration,
      ease: 'Quad.easeOut',
      onComplete: () => g.destroy()
    });
    return g;
  }

  spawnShockRing(x, y, radius = 80, color = COLORS.LIGHTNING_CYAN, duration = 260) {
    const ring = this.scene.add
      .circle(x, y, 8, color, 0)
      .setStrokeStyle(3, color, 0.9)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(DEPTH.VFX + 3);

    this.scene.tweens.add({
      targets: ring,
      radius,
      alpha: 0,
      duration,
      ease: 'Quad.easeOut',
      onUpdate: () => {
        ring.setScale(ring.radius / 8);
      },
      onComplete: () => ring.destroy()
    });
    return ring;
  }

  spawnThunderburst(x, y, radius = 95, color = COLORS.LIGHTNING_CYAN) {
    this.spawnShockRing(x, y, radius, color, 260);
    for (let i = 0; i < 4; i += 1) {
      const a = (Math.PI * 2 * i) / 4 + Math.random() * 0.5;
      this.spawnLightningBolt(
        x,
        y,
        x + Math.cos(a) * radius * 0.85,
        y + Math.sin(a) * radius * 0.85,
        color,
        2,
        180
      );
    }
  }

  spawnGroundTelegraphArc(x, y, angle, radius, arcRad, durationMs) {
    const g = this.scene.add.graphics().setDepth(DEPTH.FLOOR_DECAL + 5);
    const start = angle - arcRad / 2;
    const end = angle + arcRad / 2;

    g.fillStyle(COLORS.BEAR_RED_HIGHLIGHT, 0.24);
    g.beginPath();
    g.moveTo(x, y);
    g.arc(x, y, radius, start, end, false);
    g.closePath();
    g.fillPath();

    g.lineStyle(2, 0xff6b7f, 0.9);
    g.beginPath();
    g.moveTo(x, y);
    g.arc(x, y, radius, start, end, false);
    g.closePath();
    g.strokePath();

    g.setAlpha(0.25);
    this.scene.tweens.add({
      targets: g,
      alpha: 0.95,
      duration: durationMs,
      ease: 'Sine.easeIn',
      onComplete: () => g.destroy()
    });
    return g;
  }

  spawnGroundTelegraphLane(x, y, angle, length, width, durationMs) {
    const rect = this.scene.add
      .rectangle(x, y, length, width, COLORS.BEAR_RED_HIGHLIGHT, 0.22)
      .setOrigin(0, 0.5)
      .setRotation(angle)
      .setStrokeStyle(2, 0xff6b7f, 0.92)
      .setDepth(DEPTH.FLOOR_DECAL + 5)
      .setAlpha(0.25);

    this.scene.tweens.add({
      targets: rect,
      alpha: 0.95,
      duration: durationMs,
      ease: 'Sine.easeIn',
      onComplete: () => rect.destroy()
    });
    return rect;
  }

  spawnGroundTelegraphCircle(x, y, radius, durationMs) {
    const outer = this.scene.add
      .circle(x, y, radius, COLORS.BEAR_RED_HIGHLIGHT, 0.16)
      .setStrokeStyle(2, 0xff6b7f, 0.95)
      .setDepth(DEPTH.FLOOR_DECAL + 5);

    const fill = this.scene.add
      .circle(x, y, radius, COLORS.BEAR_RED_HIGHLIGHT, 0.32)
      .setScale(0.08)
      .setDepth(DEPTH.FLOOR_DECAL + 6);

    this.scene.tweens.add({
      targets: fill,
      scale: 1,
      duration: durationMs,
      ease: 'Linear',
      onComplete: () => {
        outer.destroy();
        fill.destroy();
      }
    });
    return { outer, fill };
  }

  spawnRaijinConvergence(x, y, durationMs = 350) {
    const ring = this.scene.add
      .circle(x, y, 70, COLORS.ANCHOR_GOLD, 0)
      .setStrokeStyle(2, 0xf8f3db, 0.9)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(DEPTH.VFX + 8);

    this.scene.tweens.add({
      targets: ring,
      scale: 0.12,
      alpha: 1,
      duration: durationMs,
      ease: 'Quad.easeIn',
      onComplete: () => ring.destroy()
    });
  }

  spawnRaijinBlinkSlash(x1, y1, x2, y2) {
    const g = this.scene.add.graphics().setDepth(DEPTH.VFX + 12);
    g.setBlendMode(Phaser.BlendModes.ADD);

    g.lineStyle(18, COLORS.ANCHOR_GOLD, 0.65);
    g.lineBetween(x1, y1, x2, y2);
    g.lineStyle(6, 0xffffff, 1);
    g.lineBetween(x1, y1, x2, y2);

    this.spawnLightningBolt(x1, y1, x2, y2, COLORS.ANCHOR_GOLD, 3, 420);

    this.scene.tweens.add({
      targets: g,
      alpha: 0,
      duration: 480,
      ease: 'Quad.easeOut',
      onComplete: () => g.destroy()
    });
  }

  spawnHaloShatter(x, y) {
    for (let i = 0; i < 6; i += 1) {
      const a = (Math.PI * 2 * i) / 6 + 0.3;
      const shard = this.scene.add
        .rectangle(x, y, 6, 4, COLORS.BEAR_RED_HIGHLIGHT)
        .setStrokeStyle(1, 0xffffff, 0.9)
        .setDepth(DEPTH.VFX + 10)
        .setRotation(a);

      this.scene.tweens.add({
        targets: shard,
        x: x + Math.cos(a) * Phaser.Math.Between(42, 78),
        y: y + Math.sin(a) * Phaser.Math.Between(36, 68) + 18,
        angle: Phaser.Math.Between(-240, 240),
        alpha: 0,
        duration: 720,
        ease: 'Quad.easeOut',
        onComplete: () => shard.destroy()
      });
    }
  }

  spawnDarkDust(x, y, count = 24) {
    for (let i = 0; i < count; i += 1) {
      const p = this.scene.add
        .image(
          x + Phaser.Math.Between(-28, 28),
          y + Phaser.Math.Between(-36, 4),
          'spark_particle'
        )
        .setTint(0x1b171c)
        .setScale(Phaser.Math.FloatBetween(0.9, 1.8))
        .setAlpha(0.85)
        .setDepth(DEPTH.VFX + 5);

      this.scene.tweens.add({
        targets: p,
        x: p.x + Phaser.Math.Between(-28, 28),
        y: p.y + Phaser.Math.Between(-8, 16),
        alpha: 0,
        scale: 0.2,
        duration: Phaser.Math.Between(650, 1200),
        ease: 'Quad.easeOut',
        onComplete: () => p.destroy()
      });
    }
  }

  spawnRisingPaleAsh(x, y, count = 22) {
    for (let i = 0; i < count; i += 1) {
      const p = this.scene.add
        .image(
          x + Phaser.Math.Between(-10, 10),
          y + Phaser.Math.Between(-20, 0),
          'spark_particle'
        )
        .setTint(0xd7d5d2)
        .setScale(Phaser.Math.FloatBetween(0.5, 1.0))
        .setAlpha(0.85)
        .setDepth(DEPTH.VFX + 6);

      this.scene.tweens.add({
        targets: p,
        x: p.x + Phaser.Math.Between(12, 34),
        y: p.y - Phaser.Math.Between(40, 88),
        alpha: 0,
        duration: Phaser.Math.Between(1100, 1900),
        ease: 'Sine.easeOut',
        onComplete: () => p.destroy()
      });
    }
  }
}

