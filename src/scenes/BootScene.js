import Phaser from 'phaser';
import { ASSET_MANIFEST } from '../config/assetManifest.js';
import { AnimRegistry } from '../entities/AnimRegistry.js';
import { PlaceholderFactory } from '../gfx/PlaceholderFactory.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    this.failedKeys = new Set();

    this.load.on('loaderror', (file) => {
      this.failedKeys.add(file.key);
      console.warn('[assets] missing', file.key, file.src);
    });

    // Load bundled pixel bitmap font if present
    this.load.bitmapFont('pixel_font', 'assets/fonts/pixel_font.png', 'assets/fonts/pixel_font.xml');

    // Load any real pixel-art PNGs / sheets / Aseprite exports specified in ASSET_MANIFEST
    Object.entries(ASSET_MANIFEST).forEach(([key, entry]) => {
      if (!entry || !entry.path) return;
      const t = entry.type || (entry.frameWidth ? 'sheet' : 'image');

      if (t === 'aseprite') {
        this.load.aseprite(key, entry.path, entry.json);
      } else if (t === 'sheet') {
        const src = entry.normal ? [entry.path, entry.normal] : entry.path;
        this.load.spritesheet(key, src, {
          frameWidth: entry.frameWidth,
          frameHeight: entry.frameHeight
        });
      } else {
        const src = entry.normal ? [entry.path, entry.normal] : entry.path;
        this.load.image(key, src);
      }
    });
  }

  create() {
    // Auto-generate placeholder pixel-art textures for any key missing or null
    PlaceholderFactory.createAll(this);

    // Apply LINEAR filtering to portrait textures (or NEAREST when chunky mode is toggled)
    this.applyPortraitFilters(Phaser.Textures.FilterMode.LINEAR);

    // Build animations from loaded sheets / Aseprite files
    AnimRegistry.build(this, ASSET_MANIFEST);

    const params = new URLSearchParams(window.location.search);
    if (params.has('debug')) {
      this.scene.start('AnimViewerScene');
      return;
    }

    this.scene.launch('UIScene');
    this.scene.start('CabinScene');
  }

  applyPortraitFilters(filterMode) {
    Object.entries(ASSET_MANIFEST).forEach(([key, entry]) => {
      if (entry && entry.filter === 'linear' && this.textures.exists(key)) {
        this.textures.get(key).setFilter(filterMode);
      }
    });
  }
}
