import Phaser from 'phaser';
import { SoundManager } from '../audio/SoundManager.js';
import {
  AMBIENT,
  CABIN_LAYOUT,
  COLORS,
  DEPTH,
  VIEW_HEIGHT,
  VIEW_WIDTH,
  WORLD_ZOOM
} from '../config/constants.js';
import { CutscenePlayer } from '../cutscene/CutscenePlayer.js';
import { SCENE_1_SCRIPT, SCENE_2_SCRIPT } from '../cutscene/prologueScript.js';
import { Actor } from '../entities/Actor.js';
import { MonsterBear } from '../entities/MonsterBear.js';
import { DepthManager, OcclusionFader } from '../gfx/DepthManager.js';
import { FxController } from '../gfx/FxController.js';
import { LightingSystem } from '../gfx/LightingSystem.js';
import { EffectsManager } from '../vfx/EffectsManager.js';
import { Juice } from '../vfx/Juice.js';
import { TimeScaleController } from '../vfx/TimeScaleController.js';

/**
 * Scene 1 — A Small Cabin at Night.
 * Pure story cutscene: NO player movement control. Dialogue advances via key press.
 * Uses Light2D dynamic lighting, cast shadows, overhead beam occlusion, atmosphere particles,
 * postFX mood grading, letterbox + camera push-ins, and AnimController hooks.
 */
export class CabinScene extends Phaser.Scene {
  constructor() {
    super('CabinScene');
  }

  create() {
    this.cameras.main.setZoom(WORLD_ZOOM);
    this.cameras.main.centerOn(VIEW_WIDTH / 2, VIEW_HEIGHT / 2);
    this.cameras.main.setBackgroundColor('#070b14');

    this.uprightProps = [];
    this.fireFlattened = false;

    this.lighting = new LightingSystem(this, VIEW_WIDTH, VIEW_HEIGHT, {
      ambient: AMBIENT.NIGHT_CABIN
    });
    this.fx = new FxController(this);
    this.fx.setMood('cabin');
    this.timeScale = new TimeScaleController(this);
    this.effects = new EffectsManager(this);
    this.occlusionFader = new OcclusionFader(0.45);

    this.buildNightForestExterior();
    this.buildCabinInterior();
    this.buildOverheadRafters();
    this.buildCampfireAndStewPot();
    this.buildCharactersAndSceneProps();
    this.setupNightLighting();
    this.buildAtmosphere();

    this.startCutsceneWhenUIReady();
  }

  buildNightForestExterior() {
    this.add
      .rectangle(VIEW_WIDTH / 2, VIEW_HEIGHT / 2, VIEW_WIDTH, VIEW_HEIGHT, 0x0b131c)
      .setDepth(DEPTH.BACKDROP);

    const patches = [
      [88, 96, 70, 32],
      [540, 118, 84, 36],
      [104, 286, 92, 34],
      [536, 274, 86, 38]
    ];
    patches.forEach(([px, py, pw, ph]) => {
      this.add
        .ellipse(px, py, pw, ph, 0x101d26, 0.8)
        .setDepth(DEPTH.FLOOR - 8);
    });

    const treePositions = [
      [54, 108],
      [122, 86],
      [520, 92],
      [588, 120],
      [42, 224],
      [112, 314],
      [56, 338],
      [592, 232],
      [528, 318],
      [596, 344]
    ];

    treePositions.forEach(([tx, ty]) => {
      const tree = this.lighting.litSprite(tx, ty, 'pine_tree');
      DepthManager.prepareUpright(tree);
      this.uprightProps.push(tree);
    });
  }

  buildCabinInterior() {
    const left = CABIN_LAYOUT.INTERIOR_LEFT;
    const top = CABIN_LAYOUT.INTERIOR_TOP;
    const width = CABIN_LAYOUT.INTERIOR_WIDTH;
    const height = CABIN_LAYOUT.INTERIOR_HEIGHT;

    this.add
      .rectangle(left + width / 2, top + height / 2 + 6, width + 18, height + 18, 0x04060d, 0.75)
      .setDepth(DEPTH.FLOOR - 2);

    this.lighting
      .litTileSprite(left, top, width, height, 'cabin_floor_tile')
      .setOrigin(0, 0)
      .setDepth(DEPTH.FLOOR);

    this.lighting
      .litImage(320, 184, 'cabin_rug')
      .setDepth(DEPTH.FLOOR_DECAL);

    // Pale-blue moonlight beam slanting through the back-left window (additive soft shaft)
    const moonBeam = this.add.graphics().setDepth(DEPTH.FLOOR_DECAL + 2);
    moonBeam.fillStyle(COLORS.MOONLIGHT_BLUE, 0.14);
    moonBeam.fillPoints(
      [
        { x: 214, y: 98 },
        { x: 252, y: 98 },
        { x: 284, y: 158 },
        { x: 230, y: 158 }
      ],
      true
    );
    moonBeam.setBlendMode(Phaser.BlendModes.ADD);

    // Back log wall (vertical 2.5D face)
    this.backWall = this.lighting.litSprite(320, 100, 'cabin_wall_back');
    DepthManager.prepareUpright(this.backWall);

    // Shuttered window
    this.cabinWindow = this.lighting.litSprite(
      CABIN_LAYOUT.WINDOW_X,
      CABIN_LAYOUT.WINDOW_Y,
      'cabin_window'
    );
    DepthManager.prepareUpright(this.cabinWindow, 10);

    // Side walls
    const leftWall = this.lighting
      .litImage(left + 4, top - 34, 'cabin_wall_side')
      .setOrigin(0.5, 0)
      .setDepth(270);
    const rightWall = this.lighting
      .litImage(left + width - 4, top - 34, 'cabin_wall_side')
      .setOrigin(0.5, 0)
      .setDepth(270);
    this.sideWalls = [leftWall, rightWall];

    // Low front cutaway wall sill
    const frontSill = this.add.graphics().setDepth(274);
    frontSill.fillStyle(0x21150e, 1);
    frontSill.fillRect(left - 4, top + height - 4, 112, 10);
    frontSill.fillRect(left + width - 108, top + height - 4, 112, 10);
    frontSill.fillStyle(0x3a271a, 1);
    frontSill.fillRect(288, top + height - 3, 64, 7);

    // Background furniture & props (all lit by Light2D)
    const weaponRack = this.lighting.litSprite(392, 106, 'weapon_rack');
    DepthManager.prepareUpright(weaponRack);

    const mapTable = this.lighting.litSprite(422, 132, 'wooden_table');
    DepthManager.prepareUpright(mapTable);

    const backCrateA = this.lighting.litSprite(204, 122, 'wood_crate');
    DepthManager.prepareUpright(backCrateA);

    const backCrateB = this.lighting.litSprite(226, 118, 'wood_crate');
    DepthManager.prepareUpright(backCrateB);

    // Wooden cot on the left side of the campfire
    this.cot = this.lighting.litSprite(CABIN_LAYOUT.COT_X, CABIN_LAYOUT.COT_Y, 'wooden_cot');
    DepthManager.prepareUpright(this.cot, { sortOffset: -6 });

    // Wooden stool on the right side of the campfire where the Dark Elf sits
    this.stool = this.lighting.litSprite(CABIN_LAYOUT.STOOL_X, CABIN_LAYOUT.STOOL_Y, 'wood_stool');
    DepthManager.prepareUpright(this.stool, { sortOffset: -5 });

    // Foreground corner crates
    const foreCrateLeft = this.lighting.litSprite(204, 248, 'wood_crate');
    DepthManager.prepareUpright(foreCrateLeft);

    const foreCrateRight = this.lighting.litSprite(436, 246, 'wood_crate');
    DepthManager.prepareUpright(foreCrateRight);

    this.uprightProps.push(
      weaponRack,
      mapTable,
      backCrateA,
      backCrateB,
      this.cot,
      this.stool,
      foreCrateLeft,
      foreCrateRight
    );
  }

  buildOverheadRafters() {
    // Exposed crossing ceiling beams at DEPTH.OVERHEAD (fades via OcclusionFader when actors are behind)
    const beamLeft = CABIN_LAYOUT.INTERIOR_LEFT;
    const beamWidth = CABIN_LAYOUT.INTERIOR_WIDTH;

    [138, 222].forEach((beamY) => {
      const beam = this.add
        .rectangle(beamLeft + beamWidth / 2, beamY, beamWidth, 6, 0x1e130c, 0.72)
        .setDepth(DEPTH.OVERHEAD);
      this.occlusionFader.addOccluder(beam, beamY + 10, 0.72);
    });
  }

  buildCampfireAndStewPot() {
    this.campfireX = CABIN_LAYOUT.CAMPFIRE_X;
    this.campfireY = CABIN_LAYOUT.CAMPFIRE_Y;

    this.campfireBase = this.lighting.litSprite(this.campfireX, this.campfireY, 'campfire_base');
    DepthManager.prepareUpright(this.campfireBase);

    this.campfireFlame = this.add.sprite(
      this.campfireX,
      this.campfireY - 4,
      'campfire_flame_1'
    );
    DepthManager.prepareUpright(this.campfireFlame, 2);

    // Additive warm fire halo at DEPTH.LIGHT_GLOW
    this.fireHalo = this.add
      .image(this.campfireX, this.campfireY - 8, 'soft_light_mask')
      .setScale(0.65)
      .setTint(COLORS.FIRE_WARM)
      .setAlpha(0.24)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(DEPTH.LIGHT_GLOW);

    // Simmering stew pot right beside the hearth stones
    this.stewPot = this.lighting.litSprite(this.campfireX + 20, this.campfireY + 3, 'stew_pot');
    DepthManager.prepareUpright(this.stewPot);

    this.flameToggle = false;
    this.time.addEvent({
      delay: 130,
      loop: true,
      callback: () => {
        if (!this.campfireFlame || !this.campfireFlame.active) return;
        this.flameToggle = !this.flameToggle;
        this.campfireFlame.setTexture(
          this.flameToggle ? 'campfire_flame_2' : 'campfire_flame_1'
        );
        if (this.fireFlattened) {
          this.campfireFlame.setAngle(44);
          this.campfireFlame.setScale(1.32, 0.36 + Math.random() * 0.1);
          this.fireHalo.setScale(0.42);
        } else {
          this.campfireFlame.setAngle(0);
          this.campfireFlame.setScale(
            0.94 + Math.random() * 0.14,
            0.92 + Math.random() * 0.18
          );
          this.fireHalo.setScale(0.62 + Math.random() * 0.08);
        }
      }
    });

    this.time.addEvent({
      delay: 260,
      loop: true,
      callback: () => this.spawnFireEmber(1)
    });
  }

  spawnFireEmber(burstCount = 1) {
    const windX = this.fireFlattened ? 26 : 0;
    Juice.emberBurst(this, this.campfireX, this.campfireY, burstCount, windX);
  }

  buildCharactersAndSceneProps() {
    this.jaden = new Actor(this, 256, 186, 'jaden_sleeping', {
      entityKey: 'jaden',
      shadowScale: 1.15
    });
    this.jaden.playAnim('lying_idle', { fallbackTexture: 'jaden_sleeping' });

    this.seris = new Actor(this, 376, 182, 'seris_reading', {
      entityKey: 'seris',
      shadowScale: 0.9
    });
    this.seris.playAnim('seated_readIdle', { fallbackTexture: 'seris_reading' });

    this.occlusionFader.addActor(this.jaden);
    this.occlusionFader.addActor(this.seris);

    this.fireStick = this.lighting
      .litImage(358, 176, 'fire_stick')
      .setOrigin(1, 0.5)
      .setDepth(188)
      .setVisible(false);

    this.offeredBowl = this.lighting
      .litSprite(340, 177, 'wooden_bowl')
      .setDepth(192)
      .setVisible(false);

    this.floorBook = this.lighting
      .litImage(366, 186, 'closed_book')
      .setDepth(181)
      .setVisible(false);
  }

  setupNightLighting() {
    // Main warm campfire Light2D inside the cabin (radius ~230, intensity 2.2, noisy flicker)
    this.fireLight = this.lighting.addLight({
      x: this.campfireX,
      y: this.campfireY - 8,
      radius: 230,
      intensity: 2.2,
      color: COLORS.FIRE_WARM,
      tint: '255, 140, 59',
      tintAlpha: 0.22,
      flicker: 6
    });

    // Cool moonlight from the back-left window
    this.windowLight = this.lighting.addLight({
      x: 236,
      y: 110,
      radius: 120,
      intensity: 0.9,
      color: COLORS.MOONLIGHT_BLUE,
      tint: '110, 156, 235',
      tintAlpha: 0.14
    });

    // Dedicated pulse light for earFirelightGlint (intensity 0 until triggered)
    this.earGlintLight = this.lighting.addLight({
      target: this.seris.sprite,
      offsetY: -18,
      radius: 64,
      intensity: 0,
      color: 0xffb96e,
      tint: '255, 185, 110',
      tintAlpha: 0
    });
  }

  buildAtmosphere() {
    // Dust motes drifting through the window moonbeam
    this.add.particles(245, 125, 'spark_particle', {
      x: { min: -16, max: 24 },
      y: { min: -18, max: 22 },
      speedX: { min: -4, max: 6 },
      speedY: { min: -5, max: 4 },
      scale: { start: 0.35, end: 0.1 },
      alpha: { start: 0.45, end: 0 },
      tint: COLORS.MOONLIGHT_BLUE,
      lifespan: { min: 1800, max: 3200 },
      frequency: 420,
      blendMode: 'ADD'
    }).setDepth(DEPTH.OVERHEAD + 5);

    // Gentle steam rising from the stew pot
    this.add.particles(this.stewPot.x, this.stewPot.y - 10, 'spark_particle', {
      x: { min: -3, max: 3 },
      speedX: { min: -3, max: 3 },
      speedY: { min: -14, max: -8 },
      scale: { start: 0.45, end: 0.9 },
      alpha: { start: 0.28, end: 0 },
      tint: 0xd7d5d2,
      lifespan: { min: 900, max: 1500 },
      frequency: 360
    }).setDepth(DEPTH.OVERHEAD + 2);
  }

  startCutsceneWhenUIReady() {
    const uiScene = this.scene.get('UIScene');
    if (uiScene && uiScene.isReady) {
      this.runScene1Cutscene(uiScene);
    } else if (uiScene) {
      uiScene.events.once('ui-ready', () => this.runScene1Cutscene(uiScene));
    }
  }

  resetCameraView(duration = 600) {
    const cam = this.cameras.main;
    this.tweens.add({
      targets: cam,
      zoom: WORLD_ZOOM,
      duration,
      ease: 'Sine.easeInOut'
    });
    cam.pan(VIEW_WIDTH / 2, VIEW_HEIGHT / 2, duration, 'Sine.easeInOut');
  }

  async runScene1Cutscene(uiScene) {
    uiScene.fadeFromBlack(1000);
    uiScene.setLetterbox(true, 550);

    const player = new CutscenePlayer(this, uiScene, {
      onActorSpeak: (actorKey) => {
        const speaker = actorKey === 'jaden' ? this.jaden : this.seris;
        if (speaker) {
          speaker.nudge(actorKey === 'jaden' ? 1.2 : -1.2, 65);
        }
      },

      firePop: () => {
        SoundManager.playFirePop();
        this.spawnFireEmber(7);
        const prevRadius = this.fireLight.radius;
        const prevIntensity = this.fireLight.intensity;
        this.tweens.add({
          targets: this.fireLight,
          radius: prevRadius * 1.12,
          intensity: prevIntensity * 1.3,
          duration: 120,
          yoyo: true
        });
        Juice.squashStretch(this, this.campfireFlame, { x: 1.15, y: 1.25, ms: 90 });
      },

      turnPage: () => {
        SoundManager.playPageTurn();
        this.seris.playAnim('seated_turnPage', { fallbackTexture: 'seris_reading' });
        this.seris.nudge(-1, 80);
      },

      jadenCough: () => {
        this.jaden.playAnim('lying_cough', { fallbackTexture: 'jaden_sleeping' });
        this.tweens.add({
          targets: this.jaden.sprite,
          x: this.jaden.x + 1.5,
          duration: 55,
          yoyo: true,
          repeat: 2
        });
      },

      jadenPatPockets: () => {
        this.jaden.playAnim('lying_patPockets', { fallbackTexture: 'jaden_sleeping' });
        this.tweens.add({
          targets: this.jaden.sprite,
          y: this.jaden.y - 1.5,
          duration: 75,
          yoyo: true,
          repeat: 4
        });
      },

      jadenStruggleSitUp: () => {
        this.jaden.playAnim('struggleSitUp', { fallbackTexture: 'jaden_sleeping' });
        const baseY = this.jaden.y;
        this.tweens.add({
          targets: this.jaden.sprite,
          y: baseY - 3,
          scaleY: 1.08,
          duration: 240,
          ease: 'Quad.easeOut',
          onComplete: () => {
            this.tweens.add({
              targets: this.jaden.sprite,
              x: this.jaden.x + 1,
              duration: 45,
              yoyo: true,
              repeat: 6,
              onComplete: () => {
                this.jaden.setPosition(262, 189);
                this.jaden.playAnim('sitting_idle', { fallbackTexture: 'jaden_sitting' });
                this.jaden.shadow.setScale(0.95);
              }
            });
          }
        });
      },

      stareAtFire: () => {
        this.jaden.playAnim('sitting_stareFire', { fallbackTexture: 'jaden_sitting' });
        // Slow dialogue push-in (2.0 -> 2.08)
        this.tweens.add({
          targets: this.cameras.main,
          zoom: WORLD_ZOOM + 0.08,
          duration: 1400,
          ease: 'Sine.easeInOut'
        });
        this.tweens.add({
          targets: this.fireLight,
          tintAlpha: 0.27,
          duration: 500,
          yoyo: true
        });
      },

      closeBookOnFinger: () => {
        this.resetCameraView(500);
        this.seris.playAnim('seated_bookCloseOnFinger', { fallbackTexture: 'seris_book_closed' });
        this.seris.nudge(-1, 70);
      },

      earFirelightGlint: () => {
        this.seris.playAnim('seated_lookUp', { fallbackTexture: 'seris_book_closed' });
        this.cameras.main.pan(this.seris.x - 16, this.seris.y - 12, 480, 'Sine.easeOut');
        this.tweens.add({
          targets: this.cameras.main,
          zoom: WORLD_ZOOM + 0.12,
          duration: 480,
          ease: 'Sine.easeOut'
        });
        this.tweens.add({
          targets: this.earGlintLight,
          intensity: 1.4,
          tintAlpha: 0.22,
          duration: 420,
          yoyo: true
        });
      },

      pokeFireWithStick: () => {
        this.resetCameraView(450);
        this.seris.playAnim('seated_pokeFire', { fallbackTexture: 'seris_book_closed' });
        this.fireStick.setPosition(364, 174).setAngle(-12).setVisible(true);
        this.tweens.add({
          targets: this.fireStick,
          x: 344,
          y: 178,
          duration: 240,
          yoyo: true,
          hold: 180,
          onYoyo: () => {
            this.spawnFireEmber(9);
          },
          onComplete: () => {
            this.fireStick.setVisible(false);
          }
        });
      },

      ladleAndHoldOutStew: () => {
        this.seris.playAnim('seated_ladle', { fallbackTexture: 'seris_book_closed' });
        this.offeredBowl.setPosition(this.stewPot.x, this.stewPot.y - 8).setVisible(true);
        this.tweens.add({
          targets: this.offeredBowl,
          x: 294,
          y: 176,
          duration: 380,
          ease: 'Quad.easeOut'
        });
        this.seris.nudge(-3, 180);
      },

      jadenTakeAndEatStew: () => {
        this.jaden.playAnim('sitting_takeBowl', { fallbackTexture: 'jaden_sitting' });
        this.tweens.add({
          targets: this.offeredBowl,
          x: this.jaden.x + 8,
          y: this.jaden.y - 11,
          duration: 220,
          onComplete: () => {
            this.offeredBowl.setVisible(false);
            this.jaden.playAnim('sitting_eat', { fallbackTexture: 'jaden_eating' });
            this.time.delayedCall(320, () => {
              this.jaden.nudge(1.2, 110);
              this.time.delayedCall(320, () => {
                this.tweens.add({
                  targets: this.jaden.sprite,
                  y: this.jaden.y - 1.5,
                  duration: 75,
                  yoyo: true,
                  repeat: 3
                });
              });
            });
          }
        });
      },

      glanceUniform: () => {
        this.seris.playAnim('seated_glanceDown', { fallbackTexture: 'seris_book_closed' });
        this.tweens.add({
          targets: this.seris.sprite,
          scaleY: 0.97,
          duration: 140,
          yoyo: true
        });
      },

      setBookOnFloor: () => {
        this.seris.playAnim('seated_setBookDown', { fallbackTexture: 'seris_seated_empty' });
        this.floorBook.setPosition(367, 185).setVisible(true);
        this.fx.setMood('tension');
        this.tweens.add({
          targets: this.fireLight,
          radius: 195,
          intensity: 1.9,
          tintAlpha: 0.18,
          duration: 500
        });
      },

      spoonStops: () => {
        this.jaden.playAnim('sitting_spoonStop', { fallbackTexture: 'jaden_eating' });
        this.jaden.anim.freezeOnFrame(0);
        if (this.jaden.breatheTween) {
          this.jaden.breatheTween.pause();
        }
        // Subtle 1px tremor
        this.tweens.add({
          targets: this.jaden.sprite,
          x: this.jaden.x + 0.8,
          duration: 45,
          yoyo: true,
          repeat: 3
        });
      },

      growlAndSnapToFeet: () => {
        SoundManager.playGrowl();
        Juice.shake(this.cameras.main, 'rumble');
        this.fx.setMood('tension');
        this.fireFlattened = true;
        this.tweens.add({
          targets: this.fireLight,
          radius: 138,
          intensity: 1.35,
          x: this.campfireX + 10,
          duration: 140
        });

        this.seris.playAnim('snapToFeet', { fallbackTexture: 'seris_standing' });
        this.seris.setPosition(352, 178);
        Juice.dustPuff(this, 352, 178, 4);
      },

      wallExplodeCliffhanger: () => {
        SoundManager.playExplosion();
        Juice.hitStop(this.timeScale, 100);
        Juice.shake(this.cameras.main, 'blast');
        Juice.zoomPunch(this, this.cameras.main, 0.18, 280);
        this.fx.pulse('blast', 1.2);
        uiScene.flashScreen(0xffa860, 0.72, 340);
        this.spawnFireEmber(16);
        Juice.debrisBurst(this, 320, 86, 18);

        const crack = this.add.graphics().setDepth(this.backWall.depth + 2);
        crack.lineStyle(2, 0xd91e36, 0.95);
        crack.beginPath();
        crack.moveTo(316, 52);
        crack.lineTo(324, 68);
        crack.lineTo(314, 84);
        crack.lineTo(326, 99);
        crack.strokePath();
      }
    });

    await player.play(SCENE_1_SCRIPT);
    if (player.aborted) return;

    // Chain directly into Scene 2: Monster Bear Wall Smash
    uiScene.setChapterTag('PROLOGUE  |  SCENE 2: THE WALL EXPLODES');
    const scene2Player = new CutscenePlayer(this, uiScene, {
      bearWallSmash: async () => {
        SoundManager.playExplosion();
        Juice.shake(this.cameras.main, 'blast');
        Juice.zoomPunch(this, this.cameras.main, 0.25, 320);
        uiScene.flashScreen(0xffffff, 0.85, 160);
        this.fx.pulse('blast', 1.4);

        if (this.backWall) this.backWall.setAlpha(0.35);
        Juice.debrisBurst(this, 320, 96, 32);
        Juice.dustPuff(this, 320, 108, 12);

        this.bear = new MonsterBear(this, 320, 78, this.lighting, this.effects);
        this.bear.whipChains(1.8);

        await new Promise((resolve) => {
          this.tweens.add({
            targets: this.bear.body,
            y: 152,
            duration: 380,
            ease: 'Quad.easeOut',
            onUpdate: () => this.bear.syncParts(this.time.now, 16),
            onComplete: resolve
          });
        });

        // Snuff the campfire -> bear halo becomes the dominant red light
        if (this.campfireFlame) this.tweens.add({ targets: this.campfireFlame, alpha: 0, duration: 240 });
        if (this.fireHalo) this.tweens.add({ targets: this.fireHalo, alpha: 0, duration: 240 });
        if (this.fireLight) this.tweens.add({ targets: this.fireLight, intensity: 0, tintAlpha: 0, duration: 260 });
      },

      bearHurlsOut: () => {
        if (this.bear) this.bear.whipChains(2.0);
        Juice.shake(this.cameras.main, 'thud');
        Juice.afterimage(this, this.jaden.sprite, { count: 5, ms: 30, tint: 0xe2cba8 });
        Juice.afterimage(this, this.seris.sprite, { count: 5, ms: 30, tint: 0x9fb4eb });

        this.tweens.add({
          targets: this.jaden.sprite,
          x: this.jaden.x - 160,
          y: this.jaden.y + 95,
          angle: -35,
          duration: 460,
          ease: 'Quad.easeIn'
        });
        this.tweens.add({
          targets: this.seris.sprite,
          x: this.seris.x + 150,
          y: this.seris.y + 90,
          angle: 28,
          duration: 460,
          ease: 'Quad.easeIn'
        });
      }
    });

    await scene2Player.play(SCENE_2_SCRIPT);
    if (scene2Player.aborted) return;

    uiScene.fadeToBlack(450);
    await new Promise((resolve) => this.time.delayedCall(480, resolve));
    this.scene.start('ForestScene');
  }

  update(time, delta) {
    if (this.lighting) {
      this.lighting.update(time, delta);
    }
    if (this.occlusionFader) {
      this.occlusionFader.update(delta);
    }
    if (this.jaden) {
      this.jaden.updateShadow(this.campfireX, this.campfireY - 8, this.fireLight?.radius ?? 230);
    }
    if (this.seris) {
      this.seris.updateShadow(this.campfireX, this.campfireY - 8, this.fireLight?.radius ?? 230);
    }
  }
}
