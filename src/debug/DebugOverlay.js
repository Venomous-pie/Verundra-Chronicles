import Phaser from 'phaser';

/**
 * Lightweight Performance & Render Debug Overlay (toggle with F3).
 * Displays FPS, renderer mode, draw calls (when exposed), dynamic lights,
 * active particles, and estimated texture VRAM.
 */
export class DebugOverlay {
  constructor(uiScene) {
    this.uiScene = uiScene;
    this.visible = false;

    this.bg = uiScene.add
      .rectangle(16, 52, 290, 124, 0x050713, 0.86)
      .setOrigin(0, 0)
      .setStrokeStyle(1, 0x5ceeff, 0.7)
      .setDepth(2000)
      .setVisible(false);

    this.label = uiScene.add
      .text(24, 60, '', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '12px',
        color: '#c9faff',
        lineSpacing: 4
      })
      .setDepth(2001)
      .setVisible(false);

    uiScene.input.keyboard.on('keydown-F3', () => this.toggle());
  }

  toggle() {
    this.visible = !this.visible;
    this.bg.setVisible(this.visible);
    this.label.setVisible(this.visible);
  }

  estimateTextureMemoryMB() {
    let bytes = 0;
    const list = this.uiScene.textures.list;
    Object.keys(list).forEach((key) => {
      if (key.startsWith('__')) return;
      const tex = list[key];
      const src = tex.source?.[0];
      if (src && src.width && src.height) {
        bytes += src.width * src.height * 4;
      }
    });
    return (bytes / (1024 * 1024)).toFixed(1);
  }

  update() {
    if (!this.visible) return;
    const game = this.uiScene.game;
    const renderer = game.renderer;
    const isWebGL = renderer.type === Phaser.WEBGL;
    const drawCalls = isWebGL && typeof renderer.drawCount === 'number'
      ? renderer.drawCount
      : 'n/a';

    const activeScene = this.uiScene.scene.manager.getScenes(true).find(
      (s) => s.sys.settings.key !== 'UIScene'
    );

    let lightCount = 0;
    let particleCount = 0;
    if (activeScene) {
      if (activeScene.lights && activeScene.lights.active) {
        lightCount = activeScene.lights.lights?.length ?? 0;
      } else if (activeScene.lighting?.lights) {
        lightCount = activeScene.lighting.lights.length;
      }
      if (activeScene.children) {
        activeScene.children.list.forEach((child) => {
          if (child.type === 'ParticleEmitter' && typeof child.getAliveParticleCount === 'function') {
            particleCount += child.getAliveParticleCount();
          }
        });
      }
    }

    const fps = Math.round(game.loop.actualFps);
    const vram = this.estimateTextureMemoryMB();

    this.label.setText([
      `[F3 DEBUG]  ${activeScene ? activeScene.sys.settings.key : 'None'}`,
      `FPS: ${fps}   Renderer: ${isWebGL ? 'WebGL (Light2D)' : 'Canvas'}`,
      `Draw Calls: ${drawCalls}`,
      `Dynamic Lights: ${lightCount} / 10`,
      `Live Particles: ${particleCount}`,
      `Texture VRAM (est): ${vram} MB`
    ]);
  }
}

