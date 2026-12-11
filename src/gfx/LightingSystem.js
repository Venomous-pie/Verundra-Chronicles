import { COLORS, DEPTH } from '../config/constants.js';

/**
 * Night Darkness & Dynamic Lighting Overlay.
 * Uses a fast world-space HTML5 CanvasTexture so light cutouts (campfire, characters,
 * moonlight, lightning flashes) stay pixel-locked during camera zooms and shakes,
 * and can smoothly fade into dawn at the end of Scene 4.
 */
export class LightingSystem {
  constructor(scene, worldWidth, worldHeight) {
    this.scene = scene;
    this.worldWidth = worldWidth;
    this.worldHeight = worldHeight;
    this.textureKey = `lighting_canvas_${scene.sys.settings.key}`;

    if (scene.textures.exists(this.textureKey)) {
      scene.textures.remove(this.textureKey);
    }

    this.canvasTex = scene.textures.createCanvas(this.textureKey, worldWidth, worldHeight);
    this.overlayImage = scene.add
      .image(0, 0, this.textureKey)
      .setOrigin(0, 0)
      .setDepth(DEPTH.DARKNESS_OVERLAY);

    this.baseAlpha = COLORS.NIGHT_ALPHA;
    this.dawnProgress = 0; // 0 = night, 1 = golden dawn
    this.flashBoost = 0;   // 0..1 temporary lightning illumination
    this.flashColor = '150, 235, 255';

    this.lights = [];
    this.maskSource = scene.textures.get('soft_light_mask').getSourceImage();

    scene.events.once('shutdown', () => this.destroy());
  }

  /**
   * Registers a dynamic light source.
   * @param {Object} config
   * @param {number} config.x - World X (ignored if target is set)
   * @param {number} config.y - World Y (ignored if target is set)
   * @param {Phaser.GameObjects.GameObject} [config.target] - Optional object to follow
   * @param {number} [config.offsetY=0] - Y offset when following target
   * @param {number} config.radius - Cutout radius in world pixels
   * @param {number} [config.intensity=1] - Cutout strength (0..1)
   * @param {string} [config.tint=null] - Optional 'r, g, b' warm/colored glow
   * @param {number} [config.tintAlpha=0.18] - Strength of colored glow
   * @param {number} [config.flicker=0] - Flicker amplitude in pixels
   */
  addLight(config) {
    const light = {
      x: config.x ?? 0,
      y: config.y ?? 0,
      target: config.target ?? null,
      offsetX: config.offsetX ?? 0,
      offsetY: config.offsetY ?? 0,
      radius: config.radius ?? 80,
      intensity: config.intensity ?? 1.0,
      tint: config.tint ?? null,
      tintAlpha: config.tintAlpha ?? 0.16,
      flicker: config.flicker ?? 0,
      phase: Math.random() * Math.PI * 2,
      enabled: true
    };
    this.lights.push(light);
    return light;
  }

  removeLight(light) {
    const idx = this.lights.indexOf(light);
    if (idx !== -1) {
      this.lights.splice(idx, 1);
    }
  }

  /**
   * Briefly illuminates the night scene (used by lightning skills & Raijin).
   */
  flashLightning(strength = 0.75, rgb = '150, 235, 255') {
    this.flashBoost = Math.min(1, Math.max(this.flashBoost, strength));
    this.flashColor = rgb;
  }

  /**
   * Smoothly fades the night darkness into warm dawn light.
   */
  transitionToDawn(durationMs = 3500) {
    this.scene.tweens.add({
      targets: this,
      dawnProgress: 1,
      duration: durationMs,
      ease: 'Sine.easeInOut'
    });
  }

  update(time, delta) {
    if (!this.canvasTex) return;

    if (this.flashBoost > 0) {
      this.flashBoost = Math.max(0, this.flashBoost - (delta / 1000) * 3.8);
    }

    const ctx = this.canvasTex.context;
    const w = this.worldWidth;
    const h = this.worldHeight;

    ctx.clearRect(0, 0, w, h);

    // 1. Night darkness base (fades away during lightning flashes or dawn)
    const nightAlpha = Math.max(
      0,
      this.baseAlpha * (1 - this.dawnProgress) * (1 - this.flashBoost * 0.82)
    );

    if (nightAlpha > 0.005) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = `rgba(5, 7, 19, ${nightAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);

      // 2. Punch soft radial light cutouts out of the darkness
      ctx.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < this.lights.length; i += 1) {
        const l = this.lights[i];
        if (!l.enabled || l.intensity <= 0) continue;

        const lx = (l.target ? l.target.x : l.x) + l.offsetX;
        const ly = (l.target ? l.target.y : l.y) + l.offsetY;
        const wobble =
          l.flicker > 0
            ? Math.sin(time * 0.009 + l.phase) * l.flicker +
              Math.cos(time * 0.023 + l.phase * 1.7) * (l.flicker * 0.55)
            : 0;
        const r = Math.max(8, l.radius + wobble);

        ctx.globalAlpha = Math.min(1, l.intensity);
        ctx.drawImage(this.maskSource, lx - r, ly - r, r * 2, r * 2);
      }
    }

    // 3. Additive warm/colored atmospheric glow (campfire warmth, moonlight, lightning tint)
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.lights.length; i += 1) {
      const l = this.lights[i];
      if (!l.enabled || !l.tint || l.tintAlpha <= 0) continue;

      const lx = (l.target ? l.target.x : l.x) + l.offsetX;
      const ly = (l.target ? l.target.y : l.y) + l.offsetY;
      const wobble = l.flicker > 0 ? Math.sin(time * 0.011 + l.phase) * l.flicker : 0;
      const r = Math.max(8, (l.radius + wobble) * 0.92);

      const grad = ctx.createRadialGradient(lx, ly, 2, lx, ly, r);
      const alpha = l.tintAlpha * (1 - this.dawnProgress * 0.6);
      grad.addColorStop(0, `rgba(${l.tint}, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(${l.tint}, ${(alpha * 0.35).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${l.tint}, 0)`);

      ctx.globalAlpha = 1;
      ctx.fillStyle = grad;
      ctx.fillRect(lx - r, ly - r, r * 2, r * 2);
    }

    // 4. Lightning flash screen tint
    if (this.flashBoost > 0.01) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgba(${this.flashColor}, ${(this.flashBoost * 0.24).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }

    // 5. Warm golden-rose sunrise wash when dawn breaks
    if (this.dawnProgress > 0.01) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      const dawnGrad = ctx.createLinearGradient(0, 0, 0, h);
      dawnGrad.addColorStop(0, `rgba(255, 176, 108, ${(this.dawnProgress * 0.28).toFixed(3)})`);
      dawnGrad.addColorStop(1, `rgba(255, 220, 155, ${(this.dawnProgress * 0.12).toFixed(3)})`);
      ctx.fillStyle = dawnGrad;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    this.canvasTex.refresh();
  }

  destroy() {
    if (this.overlayImage) {
      this.overlayImage.destroy();
      this.overlayImage = null;
    }
    if (this.canvasTex && this.scene.textures.exists(this.textureKey)) {
      this.scene.textures.remove(this.textureKey);
      this.canvasTex = null;
    }
  }
}
