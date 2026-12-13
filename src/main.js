import Phaser from 'phaser';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from './config/constants.js';
import { AnimViewerScene } from './scenes/AnimViewerScene.js';
import { BootScene } from './scenes/BootScene.js';
import { CabinScene } from './scenes/CabinScene.js';
import { ForestScene } from './scenes/ForestScene.js';
import { UIScene } from './scenes/UIScene.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT,
  backgroundColor: '#04050c',
  pixelArt: true,
  roundPixels: true,
  antialias: false,
  render: {
    powerPreference: 'high-performance'
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: [BootScene, CabinScene, ForestScene, UIScene, AnimViewerScene]
};

// eslint-disable-next-line no-new
new Phaser.Game(config);
