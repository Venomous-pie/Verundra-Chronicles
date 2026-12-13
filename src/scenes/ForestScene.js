import Phaser from 'phaser';
import { SoundManager } from '../audio/SoundManager.js';
import { CombatManager } from '../combat/CombatManager.js';
import {
  AMBIENT,
  COLORS,
  DEPTH,
  VIEW_HEIGHT,
  VIEW_WIDTH,
  WORLD_ZOOM
} from '../config/constants.js';
import { CutscenePlayer } from '../cutscene/CutscenePlayer.js';
import { SCENE_3_SCRIPT, SCENE_4_EPILOGUE_SCRIPT } from '../cutscene/prologueScript.js';
import { Actor } from '../entities/Actor.js';
import { DarkElfPlayer } from '../entities/DarkElfPlayer.js';
import { MonsterBear } from '../entities/MonsterBear.js';
import { DepthManager, OcclusionFader } from '../gfx/DepthManager.js';
import { FxController } from '../gfx/FxController.js';
import { LightingSystem } from '../gfx/LightingSystem.js';
import { EffectsManager } from '../vfx/EffectsManager.js';
import { Juice } from '../vfx/Juice.js';
import { TimeScaleController } from '../vfx/TimeScaleController.js';

const ARENA_BOUNDS = { left: 48, right: 592, top: 64, bottom: 326 };

/**
 * Scenes 3 & 4 — Moonlit Forest Clearing, Boss Fight, and Raijin Dawn Finale.
 */
export class ForestScene extends Phaser.Scene {
  constructor() {
    super('ForestScene');
  }

  create(data = {}) {
    this.cameras.main.setZoom(WORLD_ZOOM);
    this.cameras.main.centerOn(VIEW_WIDTH / 2, VIEW_HEIGHT / 2);
    this.cameras.main.setBackgroundColor('#060914');

    this.lighting = new LightingSystem(this, VIEW_WIDTH, VIEW_HEIGHT, {
      ambient: AMBIENT.NIGHT_FOREST
    });
    this.fx = new FxController(this);
    this.fx.setMood('forest');
    this.timeScale = new TimeScaleController(this);
    this.effects = new EffectsManager(this);
    this.occlusionFader = new OcclusionFader(0.45);
    this.combat = new CombatManager(this, this.lighting, this.effects, this.fx, this.timeScale);

    this.inBossFight = false;
    this.raijinTriggered = false;

    this.buildClearingEnvironment();
    this.buildAtmosphere();
    this.setupLighting();

    const uiScene = this.scene.get('UIScene');
    this.events.once('player:died', () => this.handlePlayerDeath(uiScene));

    if (data.skipCutscene) {
      this.startBossFightDirectly(uiScene);
    } else {
      this.runScene3AndBoss(uiScene);
    }
  }

  buildClearingEnvironment() {
    // Forest floor
    this.add
      .rectangle(VIEW_WIDTH / 2, VIEW_HEIGHT / 2, VIEW_WIDTH, VIEW_HEIGHT, 0x0b131c)
      .setDepth(DEPTH.BACKDROP);

    // Arena moss & dirt rings
    this.add.ellipse(320, 198, 440, 230, 0x111d24, 0.85).setDepth(DEPTH.FLOOR);
    this.add.ellipse(320, 198, 320, 165, 0x16242b, 0.7).setDepth(DEPTH.FLOOR + 1);

    // Smoldering ruined cabin edge at top-left
    this.add.rectangle(96, 62, 110, 44, 0x1b120d, 0.92).setDepth(DEPTH.FLOOR_DECAL);

    // Ring of pine trees
    const pines = [
      [42, 76], [148, 56], [260, 52], [380, 52], [492, 56], [592, 76],
      [38, 175], [600, 175],
      [44, 290], [156, 336], [280, 342], [400, 342], [520, 248], [596, 312]
    ];
    pines.forEach(([tx, ty]) => {
      const tree = this.lighting.litSprite(tx, ty, 'pine_tree');
      DepthManager.prepareUpright(tree);
      this.occlusionFader.addOccluder(tree, ty, 0.55);
    });

    // Foreground silhouette foliage framing screen edges (Reference H)
    const leafSpots = [
      [18, 28], [622, 28], [18, 336], [622, 336]
    ];
    leafSpots.forEach(([lx, ly]) => {
      this.add
        .ellipse(lx, ly, 68, 42, 0x04070e, 0.88)
        .setDepth(DEPTH.OVERHEAD + 20);
    });
  }

  buildAtmosphere() {
    // Moonbeam shafts
    const shaft = this.add.graphics().setDepth(DEPTH.FLOOR_DECAL + 4);
    shaft.fillStyle(COLORS.MOONLIGHT_BLUE, 0.1);
    shaft.fillPoints([
      { x: 260, y: 0 }, { x: 355, y: 0 },
      { x: 420, y: 260 }, { x: 295, y: 260 }
    ], true);
    shaft.setBlendMode(Phaser.BlendModes.ADD);

    // Drifting glow motes
    this.add.particles(320, 180, 'spark_particle', {
      x: { min: -280, max: 280 },
      y: { min: -140, max: 140 },
      speedX: { min: -6, max: 6 },
      speedY: { min: -8, max: 4 },
      scale: { start: 0.45, end: 0.1 },
      alpha: { start: 0.5, end: 0 },
      tint: COLORS.LIGHTNING_CYAN,
      lifespan: { min: 2200, max: 4000 },
      frequency: 260,
      blendMode: 'ADD'
    }).setDepth(DEPTH.OVERHEAD + 6);

    // Smoldering cabin embers
    this.add.particles(96, 62, 'spark_particle', {
      x: { min: -28, max: 28 },
      speedX: { min: -6, max: 10 },
      speedY: { min: -18, max: -8 },
      scale: { start: 0.55, end: 0.1 },
      alpha: { start: 0.65, end: 0 },
      tint: COLORS.FIRE_WARM,
      lifespan: { min: 900, max: 1600 },
      frequency: 280,
      blendMode: 'ADD'
    }).setDepth(DEPTH.VFX);
  }

  setupLighting() {
    // Large cold moon light
    this.moonLight = this.lighting.addLight({
      x: 320,
      y: 80,
      radius: 420,
      intensity: 1.0,
      color: COLORS.MOONLIGHT_BLUE,
      tint: '110, 156, 235',
      tintAlpha: 0.12
    });

    // Smoldering cabin embers light
    this.emberLight = this.lighting.addLight({
      x: 96,
      y: 62,
      radius: 130,
      intensity: 1.15,
      color: COLORS.FIRE_WARM,
      tint: '255, 140, 59',
      tintAlpha: 0.18,
      flicker: 5
    });
  }

  spawnEntities(startX = 280, startY = 215, bearX = 360, bearY = 145) {
    this.jaden = new Actor(this, 505, 248, 'jaden_standing', {
      entityKey: 'jaden',
      shadowScale: 0.95
    });
    this.occlusionFader.addActor(this.jaden);

    this.player = new DarkElfPlayer(
      this,
      startX,
      startY,
      this.lighting,
      this.combat,
      this.effects,
      this.fx
    );
    this.occlusionFader.addActor(this.player);

    this.bear = new MonsterBear(this, bearX, bearY, this.lighting, this.effects);
    this.combat.register(this.player, this.bear);
  }

  async runScene3AndBoss(uiScene) {
    uiScene.fadeFromBlack(700);
    uiScene.setLetterbox(true, 450);
    uiScene.setChapterTag('PROLOGUE  |  SCENE 3: MOONLIT CLEARING');

    this.spawnEntities(290, 210, 118, 92);
    this.jaden.setPosition(312, 212);

    const player3 = new CutscenePlayer(this, uiScene, {
      midairCatchLanding: async () => {
        this.player.setPosition(286, 130);
        this.jaden.setPosition(306, 130);
        this.player.playAnim('midair_twist', { fallbackTexture: 'seris_standing' });
        await Promise.all([
          this.player.walkTo(286, 212, 420),
          this.jaden.walkTo(314, 214, 420)
        ]);
        this.player.playAnim('catch_land', { fallbackTexture: 'seris_standing' });
        Juice.dustPuff(this, 296, 214, 6);
      },

      bearChargeSlip: async () => {
        Juice.shake(this.cameras.main, 'thud');
        this.bear.whipChains(1.4);
        await new Promise((resolve) => {
          this.tweens.add({
            targets: this.bear.body,
            x: 245,
            y: 185,
            duration: 460,
            ease: 'Quad.easeOut',
            onUpdate: () => this.bear.syncParts(this.time.now, 16),
            onComplete: resolve
          });
        });
      },

      jadenShove: () => {
        this.jaden.playAnim('shove', { fallbackTexture: 'jaden_standing' });
        this.player.walkTo(246, 224, 220);
        this.jaden.setPosition(282, 206);
      },

      jadenSwattedToPine: async () => {
        Juice.hitStop(this.timeScale, 80);
        Juice.shake(this.cameras.main, 'blast');
        this.bear.whipChains(1.8);
        Juice.afterimage(this, this.jaden.sprite, { count: 4, ms: 30, tint: 0xe2cba8 });
        await this.jaden.walkTo(506, 248, 380);
        this.jaden.setTexture('jaden_sitting');
        Juice.dustPuff(this, 506, 248, 8);
      },

      jadenVisionDims: () => {
        this.fx.setMood('tension');
      },

      serisDrawsSparkingBlade: async () => {
        this.player.playAnim('drawSwordHalf', { fallbackTexture: 'seris_combat' });
        this.player.setTexture('seris_combat');
        await this.player.walkTo(458, 242, 340);
        this.effects.spawnLightningBolt(
          this.player.x,
          this.player.y - 12,
          this.player.x - 28,
          this.player.y + 8,
          COLORS.LIGHTNING_CYAN,
          2,
          240
        );
      }
    });

    await player3.play(SCENE_3_SCRIPT);
    if (player3.aborted) return;

    this.beginBossFight(uiScene);
  }

  startBossFightDirectly(uiScene) {
    uiScene.fadeFromBlack(500);
    this.spawnEntities(220, 230, 420, 160);
    this.jaden.setTexture('jaden_sitting');
    this.beginBossFight(uiScene);
  }

  beginBossFight(uiScene) {
    this.inBossFight = true;
    this.fx.setMood('fight');
    uiScene.setLetterbox(false, 400);
    uiScene.setChapterTag('PROLOGUE  |  SCENE 4: SUBJECT-09 (CHIMERA BEAR)');
    uiScene.showCombatHud(true);

    this.player.inputEnabled = true;
    this.bear.aiEnabled = true;
  }

  handlePlayerDeath(uiScene) {
    this.inBossFight = false;
    this.bear.aiEnabled = false;
    uiScene.showCombatHud(false);
    uiScene.showRetryBanner(() => {
      this.scene.restart({ skipCutscene: true });
    });
  }

  async triggerRaijinFinale() {
    if (this.raijinTriggered) return;
    this.raijinTriggered = true;
    this.inBossFight = false;

    const uiScene = this.scene.get('UIScene');
    this.player.inputEnabled = false;
    this.bear.aiEnabled = false;
    uiScene.showCombatHud(false);
    uiScene.setLetterbox(true, 300);
    uiScene.setChapterTag('PROLOGUE  |  RAIJIN: HEAVEN-SEVERING FLASH');

    // 1. 0.35s golden convergence
    this.effects.spawnRaijinConvergence(this.player.x, this.player.y - 14, 350);
    this.player.playAnim('raijin_windup', { force: true, fallbackTexture: 'seris_anchor' });
    await new Promise((r) => this.time.delayedCall(350, r));

    // 2. Instantaneous 360px blink-slash through the bear
    const angle = Math.atan2(this.bear.y - this.player.y, this.bear.x - this.player.x);
    const startX = this.player.x;
    const startY = this.player.y;
    const endX = Phaser.Math.Clamp(startX + Math.cos(angle) * 360, ARENA_BOUNDS.left + 20, ARENA_BOUNDS.right - 20);
    const endY = Phaser.Math.Clamp(startY + Math.sin(angle) * 360, ARENA_BOUNDS.top + 24, ARENA_BOUNDS.bottom - 18);

    this.effects.spawnRaijinBlinkSlash(startX, startY - 14, endX, endY - 14);
    SoundManager.playRaijin();
    this.player.setPosition(endX, endY);
    this.lighting.flashLightning(1.0, '255, 245, 200');
    this.fx.pulse('lightning', 1.6);
    Juice.zoomPunch(this, this.cameras.main, 0.35, 340);
    uiScene.flashScreen(0xffffff, 0.92, 320);

    // 99,999 true execution damage
    this.combat.damageBear(99999, { isTrueExecution: true, hitStopMs: 0 });
    Juice.popText(this, this.bear.x, this.bear.y - 64, '99,999', { color: '#f8f3db' });

    // 3. 0.65s freeze-frame -> split & crumble + pale rising ash
    this.timeScale.hitStop(650);
    await new Promise((r) => setTimeout(r, 650));

    this.player.playAnim('raijin_sheathe', { force: true, fallbackTexture: 'seris_anchor' });
    this.bear.executeRaijinSplit();

    // 4. Transition to golden dawn
    this.lighting.transitionToDawn(3200);
    this.fx.setMood('dawn');
    uiScene.setChapterTag('PROLOGUE  |  EPILOGUE: DAWN');

    const epilogue = new CutscenePlayer(this, uiScene, {
      checkJadenPulse: async () => {
        await this.player.walkTo(this.jaden.x - 24, this.jaden.y + 4, 650);
        this.player.playAnim('epilogue_checkPulse', { fallbackTexture: 'seris_standing' });
      }
    });

    await epilogue.play(SCENE_4_EPILOGUE_SCRIPT);
    if (epilogue.aborted) return;

    uiScene.setLetterbox(false, 450);
    uiScene.showEndOfPrologue(() => {
      this.scene.start('CabinScene');
    });
  }

  update(time, delta) {
    if (this.lighting) this.lighting.update(time, delta);
    if (this.occlusionFader) this.occlusionFader.update(delta);

    if (this.player) {
      this.player.update(time, delta, this.bear, ARENA_BOUNDS, () => this.triggerRaijinFinale());
      this.player.updateShadow(320, 80, 420);
    }

    if (this.bear && !this.bear.dead) {
      this.bear.update(time, delta, this.player, this.combat, ARENA_BOUNDS);
    }

    if (this.inBossFight) {
      const uiScene = this.scene.get('UIScene');
      if (uiScene && uiScene.updateCombatHud) {
        uiScene.updateCombatHud(this.player, this.bear);
      }
    }
  }
}

