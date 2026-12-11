# Replacing Placeholder Art with Real Pixel Sprites

All game visuals use standard Phaser texture keys listed in [`src/config/assetManifest.js`](../../../src/config/assetManifest.js).

To replace any placeholder shape with real pixel art:
1. Drop your `.png` sprite or spritesheet into this folder (`public/assets/sprites/`).
2. Open `src/config/assetManifest.js` and change that entry's `path` from `null` to `'assets/sprites/your_file.png'`.
3. Every upright character/prop sprite uses bottom-center origin `(0.5, 1.0)` for automatic 2.5D Y-sorting (`depth = y`).
