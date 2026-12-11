import Phaser from 'phaser';
import {
  COLORS,
  DEPTH,
  VIEW_HEIGHT,
  VIEW_WIDTH,
  WORLD_ZOOM
} from '../config/constants.js';
import { CutscenePlayer } from '../cutscene/CutscenePlayer.js';
import { SCENE_1_SCRIPT } from '../cutscene/prologueScript.js';
import { Actor } from '../entities/Actor.js';
import { DepthManager } from '../gfx/DepthManager.js';
import { LightingSystem } from '../gfx/LightingSystem.js';

/**
 * Scene 1 — A Small Cabin at Night.
 * Pure story cutscene: NO player movement control. Dialogue advances via key press.
 */
export class CabinScene extends Phaser.Scene {
  constructor() {
    super('CabinScene');
  }

  create() {
    // 2x pixel-art camera centered on the 640x360 world
    this.cameras.main.setZoom(WORLD_ZOOM);
    this.cameras.main.centerOn(VIEW_WIDTH / 2, VIEW_HEIGHT / 2);
    this.cameras.main.setBackgroundColor('#070b14');

    this.uprightProps = [];
    this.fireFlattened = false;

    this.buildNightForestExterior();
    this.buildCabinInterior();
    this.buildCampfireAndStewPot();
    this.buildCharactersAndSceneProps();
    this.setupNightLighting();

    this.startCutsceneWhenUIReady();
  }

  buildNightForestExterior() {
    this.add
      .rectangle(VIEW_WIDTH / 2, VIEW_HEIGHT / 2, VIEW_WIDTH, VIEW_HEIGHT, 0x0b131c)
      .setDepth(DEPTH.FLOOR - 10);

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
      const tree = this.add.sprite(tx, ty, 'pine_tree');
      DepthManager.prepareUpright(tree);
      this.uprightProps.push(tree);
    });
  }

  buildCabinInterior() {
    // Cabin interior footprint: x = 180..460 (280w), y = 96..264 (168h)
    const left = 180;
    const top = 96;
    const width = 280;
    const height = 168;

    this.add
      .rectangle(left + width / 2, top + height / 2 + 6, width + 18, height + 18, 0x04060d, 0.75)
      .setDepth(DEPTH.FLOOR - 2);

    this.add
      .tileSprite(left, top, width, height, 'cabin_floor_tile')
      .setOrigin(0, 0)
      .setDepth(DEPTH.FLOOR);

    this.add
      .image(320, 184, 'cabin_rug')
      .setDepth(DEPTH.FLOOR_DECAL);

    // Pale-blue moonlight beam slanting through the back-left window
    const moonBeam = this.add.graphics().setDepth(DEPTH.FLOOR_DECAL + 2);
    moonBeam.fillStyle(COLORS.MOONLIGHT_BLUE, 0.14);
    moonBeam.fillPoints(
      [
        { x: 214, y: 98 },
        { x: 252, y: 98 },
        { x: 280, y: 152 },
        { x: 232, y: 152 }
      ],
      true
    );

    // Back log wall
    this.backWall = this.add.sprite(320, 100, 'cabin_wall_back');
    DepthManager.prepareUpright(this.backWall);

    // Shuttered window
    this.cabinWindow = this.add.sprite(233, 92, 'cabin_window');
    DepthManager.prepareUpright(this.cabinWindow, 10);

    // Side walls
    const leftWall = this.add
      .image(left + 4, top - 34, 'cabin_wall_side')
      .setOrigin(0.5, 0)
      .setDepth(270);
    const rightWall = this.add
      .image(left + width - 4, top - 34, 'cabin_wall_side')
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

    // Background furniture & props
    const weaponRack = this.add.sprite(392, 106, 'weapon_rack');
    DepthManager.prepareUpright(weaponRack);

    const mapTable = this.add.sprite(422, 132, 'wooden_table');
    DepthManager.prepareUpright(mapTable);

    const backCrateA = this.add.sprite(204, 122, 'wood_crate');
    DepthManager.prepareUpright(backCrateA);

    const backCrateB = this.add.sprite(226, 118, 'wood_crate');
    DepthManager.prepareUpright(backCrateB);

    // Wooden cot on the left side of the campfire
    this.cot = this.add.sprite(256, 190, 'wooden_cot');
    DepthManager.prepareUpright(this.cot, -6);

    // Wooden stool on the right side of the campfire where the Dark Elf sits
    this.stool = this.add.sprite(376, 184, 'wood_stool');
    DepthManager.prepareUpright(this.stool, -5);

    // Foreground corner crates (higher Y -> automatically Y-sort in front)
    const foreCrateLeft = this.add.sprite(204, 248, 'wood_crate');
    DepthManager.prepareUpright(foreCrateLeft);

    const foreCrateRight = this.add.sprite(436, 246, 'wood_crate');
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

  buildCampfireAndStewPot() {
    this.campfireX = 320;
    this.campfireY = 182;

    this.campfireBase = this.add.sprite(this.campfireX, this.campfireY, 'campfire_base');
    DepthManager.prepareUpright(this.campfireBase);

    this.campfireFlame = this.add.sprite(
      this.campfireX,
      this.campfireY - 4,
      'campfire_flame_1'
    );
    DepthManager.prepareUpright(this.campfireFlame, 2);

    // Simmering stew pot right beside the hearth stones
    this.stewPot = this.add.sprite(this.campfireX + 20, this.campfireY + 3, 'stew_pot');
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
          // Campfire stays flattened sideways as something monstrous breathes outside
          this.campfireFlame.setAngle(44);
          this.campfireFlame.setScale(1.32, 0.36 + Math.random() * 0.1);
        } else {
          this.campfireFlame.setAngle(0);
          this.campfireFlame.setScale(
            0.94 + Math.random() * 0.14,
            0.92 + Math.random() * 0.18
          );
        }
      }
    });

    this.time.addEvent({
      delay: 260,
      loop: true,
      callback: () => this.spawnFireEmber()
    });
  }

  spawnFireEmber(burstCount = 1) {
    for (let i = 0; i < burstCount; i += 1) {
      const startX = this.campfireX + Phaser.Math.Between(-6, 6);
      const startY = this.campfireY - 12;
      const ember = this.add
        .image(startX, startY, 'spark_particle')
        .setScale(burstCount > 1 ? 0.65 : 0.48)
        .setTint(Math.random() > 0.35 ? COLORS.FIRE_WARM : COLORS.FIRE_CORE)
        .setDepth(this.campfireY + 15);

      const driftX = this.fireFlattened
        ? Phaser.Math.Between(18, 36)
        : Phaser.Math.Between(-12, 12);

      this.tweens.add({
        targets: ember,
        x: startX + driftX,
        y: startY - Phaser.Math.Between(18, 38),
        alpha: 0,
        duration: Phaser.Math.Between(650, 1150),
        ease: 'Sine.easeOut',
        onComplete: () => ember.destroy()
      });
    }
  }

  buildCharactersAndSceneProps() {
    // Jaden lies on the cot under a rough blanket
    this.jaden = new Actor(this, 256, 186, 'jaden_sleeping', {
      shadowScale: 1.15
    });

    // Dark Elf sits on the stool with a book open on her knee
    this.seris = new Actor(this, 376, 182, 'seris_reading', {
      shadowScale: 0.9
    });

    // Dynamic cutscene props (hidden until their exact moment in the script)
    this.fireStick = this.add
      .image(358, 176, 'fire_stick')
      .setOrigin(1, 0.5)
      .setDepth(188)
      .setVisible(false);

    this.offeredBowl = this.add
      .sprite(340, 177, 'wooden_bowl')
      .setDepth(192)
      .setVisible(false);

    this.floorBook = this.add
      .image(366, 186, 'closed_book')
      .setDepth(181)
      .setVisible(false);
  }

  setupNightLighting() {
    this.lighting = new LightingSystem(this, VIEW_WIDTH, VIEW_HEIGHT);

    // Main warm campfire light inside the cabin
    this.fireLight = this.lighting.addLight({
      x: this.campfireX,
      y: this.campfireY - 8,
      radius: 144,
      intensity: 1.0,
      tint: '255, 138, 52',
      tintAlpha: 0.22,
      flicker: 6
    });

    // Subtle personal lights around Jaden and the Dark Elf
    this.jadenLight = this.lighting.addLight({
      target: this.jaden.sprite,
      offsetY: -12,
      radius: 48,
      intensity: 0.65,
      tint: '255, 195, 135',
      tintAlpha: 0.06
    });

    this.serisLight = this.lighting.addLight({
      target: this.seris.sprite,
      offsetY: -15,
      radius: 54,
      intensity: 0.72,
      tint: '165, 195, 255',
      tintAlpha: 0.07
    });

    // Cold moonlight at the cabin window
    this.windowLight = this.lighting.addLight({
      x: 236,
      y: 110,
      radius: 64,
      intensity: 0.52,
      tint: '110, 156, 235',
      tintAlpha: 0.14
    });
  }

  startCutsceneWhenUIReady() {
    const uiScene = this.scene.get('UIScene');
    if (uiScene && uiScene.isReady) {
      this.runScene1Cutscene(uiScene);
    } else if (uiScene) {
      uiScene.events.once('ui-ready', () => this.runScene1Cutscene(uiScene));
    }
  }

  async runScene1Cutscene(uiScene) {
    uiScene.fadeFromBlack(1000);

    const player = new CutscenePlayer(this, uiScene, {
      onActorSpeak: (actorKey) => {
        const speaker = actorKey === 'jaden' ? this.jaden : this.seris;
        if (speaker) {
          speaker.nudge(actorKey === 'jaden' ? 1.2 : -1.2, 65);
        }
      },

      firePop: () => {
        this.spawnFireEmber(7);
        this.tweens.add({
          targets: this.fireLight,
          radius: 154,
          duration: 130,
          yoyo: true
        });
      },

      turnPage: () => {
        // Subtle page-turn motion without looking up
        this.seris.nudge(-1, 80);
      },

      jadenCough: () => {
        this.tweens.add({
          targets: this.jaden.sprite,
          x: this.jaden.x + 1.5,
          duration: 55,
          yoyo: true,
          repeat: 2
        });
      },

      jadenPatPockets: () => {
        // Rapid small patting motions while lying on the cot
        this.tweens.add({
          targets: this.jaden.sprite,
          y: this.jaden.y - 1.5,
          duration: 75,
          yoyo: true,
          repeat: 4
        });
      },

      jadenStruggleSitUp: () => {
        // Halfway up -> whole body locks -> grits teeth and finishes sitting up
        const baseY = this.jaden.y;
        this.tweens.add({
          targets: this.jaden.sprite,
          y: baseY - 3,
          scaleY: 1.08,
          duration: 240,
          ease: 'Quad.easeOut',
          onComplete: () => {
            // Body locks mid-motion (tight shudder)
            this.tweens.add({
              targets: this.jaden.sprite,
              x: this.jaden.x + 1,
              duration: 45,
              yoyo: true,
              repeat: 6,
              onComplete: () => {
                // Finishes sitting up on the cot
                this.jaden.setPosition(262, 189);
                this.jaden.setTexture('jaden_sitting');
                this.jaden.shadow.setScale(0.95);
              }
            });
          }
        });
      },

      stareAtFire: () => {
        this.tweens.add({
          targets: this.fireLight,
          tintAlpha: 0.27,
          duration: 500,
          yoyo: true
        });
      },

      closeBookOnFinger: () => {
        this.seris.setTexture('seris_book_closed');
        this.seris.nudge(-1, 70);
      },

      earFirelightGlint: () => {
        // Warm firelight pulse catching her pointed ears
        this.serisLight.tint = '255, 185, 110';
        this.tweens.add({
          targets: this.serisLight,
          tintAlpha: 0.2,
          radius: 64,
          duration: 420,
          yoyo: true
        });
      },

      pokeFireWithStick: () => {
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
        // Ladle from stew pot and lean/step slightly forward holding out the wooden bowl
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
        // Bowl moves into Jaden's hands; hesitates, one bite, then faster bites
        this.tweens.add({
          targets: this.offeredBowl,
          x: this.jaden.x + 8,
          y: this.jaden.y - 11,
          duration: 220,
          onComplete: () => {
            this.offeredBowl.setVisible(false);
            this.jaden.setTexture('jaden_eating');

            // Hesitates... one spoonful...
            this.time.delayedCall(320, () => {
              this.jaden.nudge(1.2, 110);
              // ...then another, faster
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
        this.tweens.add({
          targets: this.seris.sprite,
          scaleY: 0.97,
          duration: 140,
          yoyo: true
        });
      },

      setBookOnFloor: () => {
        // She sets the book down on the floor beside her stool and her tone shifts
        this.seris.setTexture('seris_seated_empty');
        this.floorBook.setPosition(367, 185).setVisible(true);
        this.tweens.add({
          targets: this.fireLight,
          radius: 128,
          tintAlpha: 0.18,
          duration: 500
        });
      },

      spoonStops: () => {
        if (this.jaden.breatheTween) {
          this.jaden.breatheTween.pause();
        }
      },

      growlAndSnapToFeet: () => {
        // Low wet growl outside: subtle rumble, campfire flattens, she's on her feet instantly
        this.cameras.main.shake(360, 0.0025);
        this.fireFlattened = true;
        this.tweens.add({
          targets: this.fireLight,
          radius: 92,
          x: this.campfireX + 10,
          duration: 140
        });

        // On her feet before he sees her move, one hand already on her sword
        this.seris.setTexture('seris_standing');
        this.seris.setPosition(352, 178);
      },

      wallExplodeCliffhanger: () => {
        // Impact flash & heavy shake right on "[The wall explodes.]" (bridges directly into Step 2)
        this.cameras.main.shake(520, 0.012);
        uiScene.flashScreen(0xffa860, 0.72, 340);
        this.spawnFireEmber(16);

        // Fracture crack across the north cabin wall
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

    if (!player.aborted) {
      uiScene.showStep1Complete(() => {
        this.scene.restart();
      });
    }
  }

  update(time, delta) {
    if (this.lighting) {
      this.lighting.update(time, delta);
    }
  }
}
