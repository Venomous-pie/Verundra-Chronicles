import Phaser from 'phaser';
import { AMBIENT, COLORS, DEPTH } from '../config/constants.js';

const MAX_LIGHT2D_LIGHTS = 10;

function parseRgbOrColor(color, tintStr) {
  if (typeof color === 'number') return color;
  if (typeof tintStr === 'string') {
    const parts = tintStr.split(',').map((n) => Math.max(0, Math.min(255, Number(n.trim()) || 0)));
    if (parts.length === 3) {
      return Phaser.Display.Color.GetColor(parts[0], parts[1], parts[2]);
    }
  }
  return 0xffb870;
}

/**
 * 2.5D Dynamic Lighting System.
 * - WebGL: uses Phaser Light2D so sprites, walls, and floors are genuinely shaded.
 * - Canvas fallback: uses the CanvasTexture darkness cutout overlay.
 * Preserves the exact public API: addLight, removeLight, flashLightning, transitionToDawn, update.
 */
export class LightingSystem {
  constructor(scene, worldWidth, worldHeight, options = {}) {
    this.scene = scene;
    this.worldWidth = worldWidth;
    this.worldHeight = worldHeight;
    this.isWebGL = scene.renderer.type === Phaser.WEBGL && options.forceCanvas !== true;
    this.lights = [];
    this.ambientColor = options.ambient ?? AMBIENT.NIGHT_CABIN;
    this.baseAmbientColor = this.ambientColor;
    this.dawnProgress = 0;
    this.flashBoost = 0;
    this.flashColor = '150, 235, 255';
    this.skyFlashLight = null;

    if (this.isWebGL) {
      scene.lights.enable().setAmbientColor(this.ambientColor);
      // Sky flash light pooled for lightning strikes
      this.skyFlashLight = scene.lights.addLight(worldWidth / 2, worldHeight / 2, 600, 0x96ebff, 0);
    } else {
      this.initCanvasFallback();
    }

    scene.events.once('shutdown', () => this.destroy());
  }

  static setLit(gameObject, enabled = true) {
    if (!gameObject || !gameObject.setPipeline) return gameObject;
    if (gameObject.scene?.renderer?.type === Phaser.WEBGL) {
      if (enabled) gameObject.setPipeline('Light2D');
      else gameObject.resetPipeline();
    }
    return gameObject;
  }

  litSprite(x, y, key, frame) {
    const obj = this.scene.add.sprite(x, y, key, frame);
    return LightingSystem.setLit(obj, this.isWebGL);
  }

  litImage(x, y, key, frame) {
    const obj = this.scene.add.image(x, y, key, frame);
    return LightingSystem.setLit(obj, this.isWebGL);
  }

  litTileSprite(x, y, w, h, key, frame) {
    const obj = this.scene.add.tileSprite(x, y, w, h, key, frame);
    return LightingSystem.setLit(obj, this.isWebGL);
  }

  initCanvasFallback() {
    this.textureKey = `lighting_canvas_${this.scene.sys.settings.key}`;
    if (this.scene.textures.exists(this.textureKey)) {
      this.scene.textures.remove(this.textureKey);
    }
    this.canvasTex = this.scene.textures.createCanvas(this.textureKey, this.worldWidth, this.worldHeight);
    this.overlayImage = this.scene.add
      .image(0, 0, this.textureKey)
      .setOrigin(0, 0)
      .setDepth(DEPTH.DARKNESS_OVERLAY);

    this.baseAlpha = COLORS.NIGHT_ALPHA;
    this.maskSource = this.scene.textures.get('soft_light_mask').getSourceImage();
  }

  addLight(config) {
    const colorInt = parseRgbOrColor(config.color, config.tint);
    const light = {
      x: config.x ?? 0,
      y: config.y ?? 0,
      target: config.target ?? null,
      offsetX: config.offsetX ?? 0,
      offsetY: config.offsetY ?? 0,
      radius: config.radius ?? 120,
      intensity: config.intensity ?? 1.0,
      color: colorInt,
      tint: config.tint ?? null,
      tintAlpha: config.tintAlpha ?? 0.16,
      flicker: config.flicker ?? 0,
      phase: Math.random() * Math.PI * 2,
      enabled: true,
      phaserLight: null
    };

    if (this.isWebGL && this.lights.length < MAX_LIGHT2D_LIGHTS - 1) {
      light.phaserLight = this.scene.lights.addLight(
        light.x,
        light.y,
        light.radius,
        light.color,
        light.intensity
      );
    }

    this.lights.push(light);
    return light;
  }

  removeLight(light) {
    const idx = this.lights.indexOf(light);
    if (idx !== -1) {
      if (light.phaserLight && this.isWebGL) {
        this.scene.lights.removeLight(light.phaserLight);
        light.phaserLight = null;
      }
      this.lights.splice(idx, 1);
    }
  }

  setAmbient(colorInt) {
    this.baseAmbientColor = colorInt;
    if (this.isWebGL) {
      this.scene.lights.setAmbientColor(colorInt);
    }
  }

  flashLightning(strength = 0.75, rgb = '150, 235, 255') {
    this.flashBoost = Math.min(1, Math.max(this.flashBoost, strength));
    this.flashColor = rgb;
  }

  transitionToDawn(durationMs = 3500) {
    this.scene.tweens.add({
      targets: this,
      dawnProgress: 1,
      duration: durationMs,
      ease: 'Sine.easeInOut'
    });
  }

  update(time, delta) {
    if (this.flashBoost > 0) {
      this.flashBoost = Math.max(0, this.flashBoost - (delta / 1000) * 3.8);
    }

    if (this.isWebGL) {
      this.updateWebGL(time);
    } else {
      this.updateCanvasFallback(time);
    }
  }

  updateWebGL(time) {
    // Interpolate ambient between night -> dawn, plus lightning flash spike
    const nightCol = Phaser.Display.Color.IntegerToColor(this.baseAmbientColor);
    const dawnCol = Phaser.Display.Color.IntegerToColor(AMBIENT.DAWN);
    let r = Phaser.Math.Linear(nightCol.red, dawnCol.red, this.dawnProgress);
    let g = Phaser.Math.Linear(nightCol.green, dawnCol.green, this.dawnProgress);
    let b = Phaser.Math.Linear(nightCol.blue, dawnCol.blue, this.dawnProgress);

    if (this.flashBoost > 0.01) {
      r = Phaser.Math.Linear(r, 225, this.flashBoost);
      g = Phaser.Math.Linear(g, 248, this.flashBoost);
      b = Phaser.Math.Linear(b, 255, this.flashBoost);
    }

    this.scene.lights.setAmbientColor(
      Phaser.Display.Color.GetColor(Math.round(r), Math.round(g), Math.round(b))
    );

    if (this.skyFlashLight) {
      this.skyFlashLight.intensity = this.flashBoost * 2.8;
    }

    for (let i = 0; i < this.lights.length; i += 1) {
      const l = this.lights[i];
      if (!l.phaserLight) continue;

      const lx = (l.target ? l.target.x : l.x) + l.offsetX;
      const ly = (l.target ? l.target.y : l.y) + l.offsetY;
      l.phaserLight.setPosition(lx, ly);

      if (!l.enabled) {
        l.phaserLight.setIntensity(0);
        continue;
      }

      let radius = l.radius;
      let intensity = l.intensity;

      if (l.flicker > 0) {
        // 2 sines + slight noise: radius +/-8%, intensity +/-15%
        const wave = Math.sin(time * 0.009 + l.phase) * 0.65 + Math.cos(time * 0.023 + l.phase * 1.7) * 0.35;
        const noise = (Math.random() - 0.5) * 0.2;
        radius = Math.max(8, l.radius * (1 + (wave + noise) * 0.08));
        intensity = Math.max(0, l.intensity * (1 + (wave + noise) * 0.15));
      }

      l.phaserLight.setRadius(radius);
      l.phaserLight.setIntensity(intensity);
      if (l.tint) {
        l.phaserLight.setColor(parseRgbOrColor(l.color, l.tint));
      }
    }
  }

  updateCanvasFallback(time) {
    if (!this.canvasTex) return;
    const ctx = this.canvasTex.context;
    const w = this.worldWidth;
    const h = this.worldHeight;

    ctx.clearRect(0, 0, w, h);

    const nightAlpha = Math.max(
      0,
      this.baseAlpha * (1 - this.dawnProgress) * (1 - this.flashBoost * 0.82)
    );

    if (nightAlpha > 0.005) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = `rgba(5, 7, 19, ${nightAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < this.lights.length; i += 1) {
        const l = this.lights[i];
        if (!l.enabled || l.intensity <= 0) continue;

        const lx = (l.target ? l.target.x : l.x) + l.offsetX;
        const ly = (l.target ? l.target.y : l.y) + l.offsetY;
        const wobble = l.flicker > 0
          ? Math.sin(time * 0.009 + l.phase) * l.flicker + Math.cos(time * 0.023 + l.phase * 1.7) * (l.flicker * 0.55)
          : 0;
        const r = Math.max(8, l.radius * 0.68 + wobble);

        ctx.globalAlpha = Math.min(1, l.intensity * 0.65);
        ctx.drawImage(this.maskSource, lx - r, ly - r, r * 2, r * 2);
      }
    }

    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.lights.length; i += 1) {
      const l = this.lights[i];
      if (!l.enabled || !l.tint || l.tintAlpha <= 0) continue;

      const lx = (l.target ? l.target.x : l.x) + l.offsetX;
      const ly = (l.target ? l.target.y : l.y) + l.offsetY;
      const r = Math.max(8, l.radius * 0.62);

      const grad = ctx.createRadialGradient(lx, ly, 2, lx, ly, r);
      const alpha = l.tintAlpha * (1 - this.dawnProgress * 0.6);
      grad.addColorStop(0, `rgba(${l.tint}, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(${l.tint}, ${(alpha * 0.35).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${l.tint}, 0)`);

      ctx.globalAlpha = 1;
      ctx.fillStyle = grad;
      ctx.fillRect(lx - r, ly - r, r * 2, r * 2);
    }

    if (this.flashBoost > 0.01) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgba(${this.flashColor}, ${(this.flashBoost * 0.24).toFixed(3)})`;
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
