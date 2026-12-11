import Phaser from 'phaser';
import { ASSET_MANIFEST } from '../config/assetManifest.js';
import { PlaceholderFactory } from '../gfx/PlaceholderFactory.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    // Load any real pixel-art PNGs specified in ASSET_MANIFEST
    Object.entries(ASSET_MANIFEST).forEach(([key, entry]) => {
      if (entry.path) {
        if (entry.frameWidth && entry.frameHeight) {
          this.load.spritesheet(key, entry.path, {
            frameWidth: entry.frameWidth,
            frameHeight: entry.frameHeight
          });
        } else {
          this.load.image(key, entry.path);
        }
      }
    });
  }

  create() {
    // Auto-generate placeholder pixel-art shapes for any asset without a PNG yet
    PlaceholderFactory.createAll(this);

    // Launch screen-space UI overlay scene in parallel and start Scene 1
    this.scene.launch('UIScene');
    this.scene.start('CabinScene');
  }
}
