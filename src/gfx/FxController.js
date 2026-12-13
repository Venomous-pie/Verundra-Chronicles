import Phaser from 'phaser';

/**
 * WebGL Post-Processing Controller (camera.postFX).
 * Provides subtle pixel-safe bloom, vignette, and ColorMatrix mood presets.
 * No-ops gracefully on Canvas renderer.
 */
export class FxController {
  constructor(scene, camera = null) {
    this.scene = scene;
    this.camera = camera ?? scene.cameras.main;
    this.enabled = scene.renderer.type === Phaser.WEBGL && Boolean(this.camera?.postFX);
    this.bloom = null;
    this.vignette = null;
    this.colorMatrix = null;

    if (this.enabled) {
      // Keep bloom subtle so pixel-art crispness survives 2x zoom
      this.bloom = this.camera.postFX.addBloom(0xffffff, 1, 1, 1.0, 0.22, 4);
      this.vignette = this.camera.postFX.addVignette(0.5, 0.5, 0.88, 0.28);
      this.colorMatrix = this.camera.postFX.addColorMatrix();
    }
  }

  setMood(mood) {
    if (!this.enabled) return;

    this.colorMatrix.reset();
    if (mood === 'cabin') {
      this.bloom.strength = 0.22;
      this.vignette.radius = 0.88;
      this.vignette.strength = 0.28;
      this.colorMatrix.contrast(0.06);
    } else if (mood === 'tension') {
      this.bloom.strength = 0.26;
      this.vignette.radius = 0.72;
      this.vignette.strength = 0.44;
      this.colorMatrix.saturate(-0.18);
    } else if (mood === 'forest') {
      this.bloom.strength = 0.32;
      this.vignette.radius = 0.84;
      this.vignette.strength = 0.32;
      this.colorMatrix.saturate(-0.12);
    } else if (mood === 'fight') {
      this.bloom.strength = 0.34;
      this.vignette.radius = 0.78;
      this.vignette.strength = 0.36;
      this.colorMatrix.contrast(0.1);
    } else if (mood === 'dawn') {
      this.bloom.strength = 0.28;
      this.vignette.radius = 0.94;
      this.vignette.strength = 0.16;
      this.colorMatrix.sepia(0.15);
    }
  }

  pulse(type = 'lightning', strength = 1) {
    if (!this.enabled) return;
    const baseStrength = this.bloom.strength;
    const peak = type === 'lightning' ? baseStrength + 0.55 * strength : baseStrength + 0.35 * strength;
    this.bloom.strength = peak;
    this.scene.tweens.add({
      targets: this.bloom,
      strength: baseStrength,
      duration: 240,
      ease: 'Quad.easeOut'
    });
  }
}

