import Phaser from 'phaser';
import { ASSET_MANIFEST } from '../config/assetManifest.js';
import { AMBIENT, SCREEN_HEIGHT, SCREEN_WIDTH } from '../config/constants.js';
import { Actor } from '../entities/Actor.js';
import { LightingSystem } from '../gfx/LightingSystem.js';

const PORTRAIT_EXPR_LIST = [
  'portrait_seris_neutral',
  'portrait_seris_serious',
  'portrait_seris_smile',
  'portrait_seris_alarmed',
  'portrait_seris_injured',
  'portrait_seris_transformation'
];

/**
 * Debug Animation & Lighting Viewer (?debug URL flag).
 * Allows inspecting character clips, stepping frames, toggling Light2D/shadows/normals,
 * cycling portrait expressions, and jumping back to CabinScene.
 */
export class AnimViewerScene extends Phaser.Scene {
  constructor() {
    super('AnimViewerScene');
  }

  create() {
    this.cameras.main.setBackgroundColor('#0b0f1d');
    this.lightsEnabled = true;
    this.shadowsEnabled = true;
    this.normalsEnabled = true;
    this.charKeys = ['seris', 'jaden', 'bear_body'];
    this.charIdx = 0;
    this.clipIdx = 0;
    this.portraitIdx = 0;
    this.paused = false;

    this.lighting = new LightingSystem(this, SCREEN_WIDTH, SCREEN_HEIGHT, {
      ambient: AMBIENT.NIGHT_CABIN
    });

    // Floor reference pad
    this.floor = this.lighting.litImage(SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2 + 40, 'cabin_floor_tile')
      .setScale(8, 5);

    this.testLight = this.lighting.addLight({
      x: SCREEN_WIDTH / 2 - 90,
      y: SCREEN_HEIGHT / 2 - 40,
      radius: 360,
      intensity: 2.2,
      color: 0xff8c3b,
      flicker: 0
    });

    this.spawnActor();

    // Portrait preview in top-right
    this.portraitPreview = this.add
      .image(SCREEN_WIDTH - 140, 140, PORTRAIT_EXPR_LIST[0])
      .setDisplaySize(180, 180);

    this.portraitLabel = this.add
      .text(SCREEN_WIDTH - 140, 245, PORTRAIT_EXPR_LIST[0], {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '13px',
        color: '#f3e3a0'
      })
      .setOrigin(0.5);

    this.hudText = this.add.text(24, 24, '', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '14px',
      color: '#c9faff',
      lineSpacing: 6
    });

    this.bindControls();
    this.refreshHud();
  }

  spawnActor() {
    if (this.actor) {
      this.actor.destroy();
      this.actor = null;
    }
    const key = this.charKeys[this.charIdx];
    const fallbackMap = {
      seris: 'seris_standing',
      jaden: 'jaden_standing',
      bear_body: 'bear_body'
    };
    const fallback = fallbackMap[key];
    const tex = this.textures.exists(key) && ASSET_MANIFEST[key]?.path ? key : fallback;

    this.actor = new Actor(this, SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2 + 40, tex, {
      entityKey: key,
      breathe: false
    });
    this.actor.sprite.setScale(4);
    this.clips = Object.keys(ASSET_MANIFEST[key]?.anims ?? {});
    this.clipIdx = 0;
    this.playCurrentClip();
  }

  playCurrentClip() {
    if (!this.actor || this.clips.length === 0) return;
    const clip = this.clips[this.clipIdx];
    this.actor.playAnim(clip, { force: true });
    this.paused = false;
  }

  bindControls() {
    this.input.on('pointermove', (ptr) => {
      if (ptr.isDown && this.testLight) {
        this.testLight.x = ptr.x;
        this.testLight.y = ptr.y;
      }
    });

    this.input.keyboard.on('keydown-C', () => {
      this.charIdx = (this.charIdx + 1) % this.charKeys.length;
      this.spawnActor();
      this.refreshHud();
    });

    this.input.keyboard.on('keydown-RIGHT', () => {
      if (this.clips.length === 0) return;
      this.clipIdx = (this.clipIdx + 1) % this.clips.length;
      this.playCurrentClip();
      this.refreshHud();
    });

    this.input.keyboard.on('keydown-LEFT', () => {
      if (this.clips.length === 0) return;
      this.clipIdx = (this.clipIdx - 1 + this.clips.length) % this.clips.length;
      this.playCurrentClip();
      this.refreshHud();
    });

    this.input.keyboard.on('keydown-SPACE', () => {
      this.paused = !this.paused;
      if (this.actor?.sprite?.anims) {
        if (this.paused) this.actor.sprite.anims.pause();
        else this.actor.sprite.anims.resume();
      }
      this.refreshHud();
    });

    this.input.keyboard.on('keydown-PERIOD', () => {
      if (this.actor?.sprite?.anims?.currentAnim) {
        this.paused = true;
        this.actor.sprite.anims.pause();
        this.actor.sprite.anims.nextFrame();
      }
      this.refreshHud();
    });

    this.input.keyboard.on('keydown-L', () => {
      this.lightsEnabled = !this.lightsEnabled;
      this.testLight.enabled = this.lightsEnabled;
      this.refreshHud();
    });

    this.input.keyboard.on('keydown-S', () => {
      this.shadowsEnabled = !this.shadowsEnabled;
      if (this.actor) {
        this.actor.shadow.setVisible(this.shadowsEnabled);
        this.actor.castShadow.setVisible(this.shadowsEnabled);
      }
      this.refreshHud();
    });

    this.input.keyboard.on('keydown-N', () => {
      this.normalsEnabled = !this.normalsEnabled;
      LightingSystem.setLit(this.floor, this.normalsEnabled);
      LightingSystem.setLit(this.actor.sprite, this.normalsEnabled);
      this.refreshHud();
    });

    this.input.keyboard.on('keydown-F', () => {
      if (this.actor) {
        this.actor.sprite.setFlipX(!this.actor.sprite.flipX);
      }
      this.refreshHud();
    });

    this.input.keyboard.on('keydown-E', () => {
      this.portraitIdx = (this.portraitIdx + 1) % PORTRAIT_EXPR_LIST.length;
      const key = PORTRAIT_EXPR_LIST[this.portraitIdx];
      if (this.textures.exists(key)) {
        this.portraitPreview.setTexture(key).setDisplaySize(180, 180);
      }
      this.portraitLabel.setText(key);
      this.refreshHud();
    });

    this.input.keyboard.on('keydown-ONE', () => {
      this.scene.launch('UIScene');
      this.scene.start('CabinScene');
    });

    this.input.keyboard.on('keydown-TWO', () => {
      this.scene.launch('UIScene');
      this.scene.start('ForestScene');
    });

    this.input.keyboard.on('keydown-THREE', () => {
      this.scene.launch('UIScene');
      this.scene.start('ForestScene', { skipCutscene: true });
    });
  }

  refreshHud() {
    const key = this.charKeys[this.charIdx];
    const clip = this.clips[this.clipIdx] ?? '(none - placeholder)';
    const hasSheet = Boolean(ASSET_MANIFEST[key]?.path);
    this.hudText.setText([
      'ANIMATION & LIGHTING VIEWER (?debug)',
      `Character [C]: ${key} (${hasSheet ? 'SHEET' : 'PLACEHOLDER'})`,
      `Clip [<- / ->]: ${clip}   State: ${this.paused ? 'PAUSED' : 'PLAYING'}`,
      '[SPACE] Play/Pause   [.] Step Frame   [F] FlipX',
      `[L] Lights: ${this.lightsEnabled ? 'ON' : 'OFF'}   [S] Shadows: ${this.shadowsEnabled ? 'ON' : 'OFF'}   [N] Lit/Normals: ${this.normalsEnabled ? 'ON' : 'OFF'}`,
      '[E] Cycle Portrait Expression   [Drag] Move Test Light',
      '[1] CabinScene (Scene 1-2)   [2] ForestScene (Scene 3)   [3] Boss Fight (Scene 4)'
    ]);
  }

  update(time, delta) {
    if (this.lighting) {
      this.lighting.update(time, delta);
    }
    if (this.actor && this.shadowsEnabled) {
      this.actor.updateShadow(this.testLight.x, this.testLight.y, this.testLight.radius);
    }
  }
}

