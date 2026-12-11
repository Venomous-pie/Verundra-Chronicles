import Phaser from 'phaser';
import { ASSET_MANIFEST } from '../config/assetManifest.js';
import { COLORS } from '../config/constants.js';

/**
 * Generates clean, readable pixel-scale placeholder textures for any key in
 * ASSET_MANIFEST that does not yet have an external PNG loaded.
 */
export class PlaceholderFactory {
  static createAll(scene) {
    const generators = {
      jaden_sleeping: () => PlaceholderFactory.makeJadenSleeping(scene),
      jaden_sitting: () => PlaceholderFactory.makeJadenSitting(scene, false),
      jaden_eating: () => PlaceholderFactory.makeJadenSitting(scene, true),
      jaden_standing: () => PlaceholderFactory.makeJadenStanding(scene),
      seris_reading: () => PlaceholderFactory.makeSerisSeated(scene, 'seris_reading', 'open'),
      seris_book_closed: () => PlaceholderFactory.makeSerisSeated(scene, 'seris_book_closed', 'closed'),
      seris_seated_empty: () => PlaceholderFactory.makeSerisSeated(scene, 'seris_seated_empty', 'none'),
      seris_standing: () => PlaceholderFactory.makeSerisStanding(scene, 'seris_standing', null),
      seris_combat: () => PlaceholderFactory.makeSerisStanding(scene, 'seris_combat', COLORS.LIGHTNING_CYAN),
      seris_anchor: () => PlaceholderFactory.makeSerisStanding(scene, 'seris_anchor', COLORS.ANCHOR_GOLD),
      portrait_jaden: () => PlaceholderFactory.makePortraitJaden(scene),
      portrait_seris: () => PlaceholderFactory.makePortraitSeris(scene),
      cabin_floor_tile: () => PlaceholderFactory.makeCabinFloorTile(scene),
      cabin_wall_back: () => PlaceholderFactory.makeCabinWallBack(scene),
      cabin_wall_side: () => PlaceholderFactory.makeCabinWallSide(scene),
      cabin_window: () => PlaceholderFactory.makeCabinWindow(scene),
      cabin_rug: () => PlaceholderFactory.makeCabinRug(scene),
      wooden_cot: () => PlaceholderFactory.makeWoodenCot(scene),
      wood_stool: () => PlaceholderFactory.makeWoodStool(scene),
      wood_crate: () => PlaceholderFactory.makeWoodCrate(scene),
      weapon_rack: () => PlaceholderFactory.makeWeaponRack(scene),
      wooden_table: () => PlaceholderFactory.makeWoodenTable(scene),
      campfire_base: () => PlaceholderFactory.makeCampfireBase(scene),
      campfire_flame_1: () => PlaceholderFactory.makeCampfireFlame(scene, 'campfire_flame_1', 0),
      campfire_flame_2: () => PlaceholderFactory.makeCampfireFlame(scene, 'campfire_flame_2', 1),
      stew_pot: () => PlaceholderFactory.makeStewPot(scene),
      wooden_bowl: () => PlaceholderFactory.makeWoodenBowl(scene),
      closed_book: () => PlaceholderFactory.makeClosedBook(scene),
      fire_stick: () => PlaceholderFactory.makeFireStick(scene),
      pine_tree: () => PlaceholderFactory.makePineTree(scene),
      bear_body: () => PlaceholderFactory.makeBearBody(scene),
      bear_embedded_man: () => PlaceholderFactory.makeBearEmbeddedMan(scene),
      bear_halo: () => PlaceholderFactory.makeBearHalo(scene),
      bear_chain: () => PlaceholderFactory.makeBearChain(scene),
      soft_light_mask: () => PlaceholderFactory.makeSoftLightMask(scene),
      actor_shadow: () => PlaceholderFactory.makeActorShadow(scene),
      spark_particle: () => PlaceholderFactory.makeSparkParticle(scene)
    };

    Object.keys(ASSET_MANIFEST).forEach((key) => {
      if (!scene.textures.exists(key) && generators[key]) {
        generators[key]();
      }
    });
  }

  static makeGraphics(scene) {
    return scene.make.graphics({ x: 0, y: 0, add: false });
  }

  static makeJadenSleeping(scene) {
    const g = this.makeGraphics(scene);
    // Modern jacket shoulder peeking from under a rough wool blanket (30x18)
    g.fillStyle(0x3a495c, 1);
    g.fillRect(8, 7, 7, 8);
    // Rough coarse blanket draped over torso & legs
    g.fillStyle(0x635545, 1);
    g.fillRect(12, 6, 17, 10);
    g.fillStyle(0x524537, 1);
    g.fillRect(14, 8, 13, 2);
    g.fillRect(15, 12, 11, 2);
    // Head on cot pillow
    g.fillStyle(0xf0c7a8, 1);
    g.fillRect(2, 6, 7, 7);
    // Dark hair
    g.fillStyle(COLORS.JADEN_HAIR, 1);
    g.fillRect(1, 5, 6, 4);
    g.fillRect(1, 6, 2, 6);
    g.generateTexture('jaden_sleeping', 30, 18);
    g.destroy();
  }

  static makeJadenSitting(scene, withBowl = false) {
    const key = withBowl ? 'jaden_eating' : 'jaden_sitting';
    const g = this.makeGraphics(scene);
    // Jeans / trousers sitting on edge of cot (22x26)
    g.fillStyle(0x2d3545, 1);
    g.fillRect(5, 19, 13, 6);
    // Modern casual jacket/shirt ("from the mall", clean even seam lines)
    g.fillStyle(0x3f5166, 1);
    g.fillRect(5, 11, 12, 9);
    g.fillStyle(0xd8cfc0, 1);
    g.fillRect(9, 11, 4, 8); // inner tee
    // Clean even stitching detail
    g.fillStyle(0x667f9c, 1);
    g.fillRect(8, 11, 1, 8);
    g.fillRect(13, 11, 1, 8);
    // Arm & hand
    g.fillStyle(0xf0c7a8, 1);
    g.fillRect(15, 14, 3, 4);
    if (withBowl) {
      // Holding wooden bowl of hot stew
      g.fillStyle(0x7a4e2d, 1);
      g.fillRect(14, 13, 7, 4);
      g.fillStyle(0xd98a3c, 1);
      g.fillRect(15, 13, 5, 2);
    }
    // Head
    g.fillStyle(0xf0c7a8, 1);
    g.fillRect(6, 3, 10, 8);
    // Hair
    g.fillStyle(COLORS.JADEN_HAIR, 1);
    g.fillRect(5, 1, 12, 4);
    g.fillRect(5, 3, 2, 5);
    // Eyes facing right toward campfire & Dark Elf
    g.fillStyle(0x1b1921, 1);
    g.fillRect(10, 6, 2, 2);
    g.fillRect(14, 6, 2, 2);
    g.generateTexture(key, 22, 26);
    g.destroy();
  }

  static makeJadenStanding(scene) {
    const g = this.makeGraphics(scene);
    // Sneakers/boots & jeans (22x32)
    g.fillStyle(0x24262e, 1);
    g.fillRect(6, 28, 4, 4);
    g.fillRect(12, 28, 4, 4);
    g.fillStyle(0x2d3545, 1);
    g.fillRect(6, 21, 10, 7);
    // Modern jacket over tee
    g.fillStyle(0x3f5166, 1);
    g.fillRect(5, 12, 12, 10);
    g.fillStyle(0xd8cfc0, 1);
    g.fillRect(9, 12, 4, 9);
    // Head & hair
    g.fillStyle(0xf0c7a8, 1);
    g.fillRect(6, 4, 10, 8);
    g.fillStyle(COLORS.JADEN_HAIR, 1);
    g.fillRect(5, 2, 12, 4);
    g.fillStyle(0x1b1921, 1);
    g.fillRect(8, 7, 2, 2);
    g.fillRect(13, 7, 2, 2);
    g.generateTexture('jaden_standing', 22, 32);
    g.destroy();
  }

  static makeSerisSeated(scene, key, bookState = 'open') {
    const g = this.makeGraphics(scene);
    // Seated on stool facing left toward fire (24x30)
    g.fillStyle(0x111524, 1);
    g.fillRect(5, 24, 5, 6);
    g.fillRect(11, 24, 5, 6);
    // Military uniform coat
    g.fillStyle(COLORS.SERIS_UNIFORM, 1);
    g.fillRect(6, 12, 13, 13);
    // Silver uniform trim
    g.fillStyle(COLORS.SERIS_TRIM, 1);
    g.fillRect(6, 12, 13, 2);
    g.fillRect(10, 14, 2, 9);
    // Sheathed sword resting within instant reach
    g.fillStyle(0x4b5675, 1);
    g.fillRect(19, 10, 3, 19);
    g.fillStyle(COLORS.ANCHOR_GOLD, 1);
    g.fillRect(18, 9, 5, 2);
    // Dark elf head & long pointed ears catching firelight
    g.fillStyle(COLORS.SERIS_SKIN, 1);
    g.fillRect(7, 4, 10, 8);
    g.fillRect(3, 6, 4, 2);  // front pointed ear tip
    g.fillRect(17, 6, 5, 2); // long pointed ear catching firelight
    g.fillStyle(0xa398b8, 1);
    g.fillRect(3, 6, 2, 1);  // warm firelight highlight on ear tip
    // Silver-white hair
    g.fillStyle(COLORS.SERIS_HAIR, 1);
    g.fillRect(6, 2, 12, 4);
    g.fillRect(15, 4, 4, 8);
    // Eyes (angled down at page when 'open', level on Jaden otherwise)
    const eyeY = bookState === 'open' ? 8 : 7;
    g.fillStyle(0xf5c84c, 1);
    g.fillRect(8, eyeY, 2, 2);
    g.fillRect(12, eyeY, 2, 2);

    if (bookState === 'open') {
      // Open book resting on her knee
      g.fillStyle(0x7c4d2b, 1);
      g.fillRect(2, 16, 8, 6);
      g.fillStyle(0xf2e8cf, 1);
      g.fillRect(3, 17, 6, 4);
    } else if (bookState === 'closed') {
      // Closed book held on her finger on her knee
      g.fillStyle(0x7c4d2b, 1);
      g.fillRect(3, 18, 8, 4);
      g.fillStyle(0xd9c89e, 1);
      g.fillRect(4, 19, 6, 1);
    }

    g.generateTexture(key, 24, 30);
    g.destroy();
  }

  static makeSerisStanding(scene, key = 'seris_standing', bladeColor = null) {
    const w = key === 'seris_anchor' ? 28 : 26;
    const h = key === 'seris_anchor' ? 36 : 34;
    const ox = Math.floor((w - 24) / 2);
    const oy = h - 34;
    const g = this.makeGraphics(scene);

    if (key === 'seris_anchor') {
      g.fillStyle(COLORS.ANCHOR_GOLD, 0.35);
      g.fillCircle(w / 2, 16, 12);
    }

    // Boots
    g.fillStyle(0x101320, 1);
    g.fillRect(ox + 6, oy + 28, 4, 6);
    g.fillRect(ox + 14, oy + 28, 4, 6);
    // Military uniform coat
    g.fillStyle(COLORS.SERIS_UNIFORM, 1);
    g.fillRect(ox + 5, oy + 13, 14, 16);
    const trimColor = key === 'seris_anchor' ? COLORS.ANCHOR_GOLD : COLORS.SERIS_TRIM;
    g.fillStyle(trimColor, 1);
    g.fillRect(ox + 4, oy + 13, 16, 2);
    g.fillRect(ox + 11, oy + 15, 2, 12);
    // Head & long pointed dark-elf ears
    g.fillStyle(COLORS.SERIS_SKIN, 1);
    g.fillRect(ox + 7, oy + 4, 10, 9);
    g.fillRect(ox + 2, oy + 7, 5, 2);
    g.fillRect(ox + 17, oy + 7, 5, 2);
    // Silver hair
    g.fillStyle(COLORS.SERIS_HAIR, 1);
    g.fillRect(ox + 6, oy + 2, 12, 4);
    g.fillRect(ox + 5, oy + 4, 2, 7);
    g.fillRect(ox + 17, oy + 4, 2, 7);
    // Eyes
    g.fillStyle(0xf5c84c, 1);
    g.fillRect(ox + 8, oy + 8, 2, 2);
    g.fillRect(ox + 13, oy + 8, 2, 2);

    // Sword (one hand already gripping the sword hilt when standing in cabin!)
    if (bladeColor) {
      g.fillStyle(bladeColor, 1);
      g.fillRect(ox + 19, oy + 6, 3, 18);
      g.fillStyle(COLORS.ANCHOR_GOLD, 1);
      g.fillRect(ox + 18, oy + 22, 5, 2);
    } else {
      g.fillStyle(0x4b5675, 1);
      g.fillRect(ox + 18, oy + 17, 3, 14);
      g.fillStyle(COLORS.ANCHOR_GOLD, 1);
      g.fillRect(ox + 17, oy + 15, 5, 2);
      // Gloved hand gripping the hilt
      g.fillStyle(0x2a334d, 1);
      g.fillRect(ox + 17, oy + 13, 4, 3);
    }

    g.generateTexture(key, w, h);
    g.destroy();
  }

  static makePortraitJaden(scene) {
    const g = this.makeGraphics(scene);
    g.fillStyle(0x181c2b, 1);
    g.fillRect(0, 0, 64, 64);
    // Modern jacket & inner tee shoulders
    g.fillStyle(0x3f5166, 1);
    g.fillRect(12, 44, 40, 20);
    g.fillStyle(0xd8cfc0, 1);
    g.fillRect(26, 45, 12, 19);
    // Neck & Face
    g.fillStyle(0xf0c7a8, 1);
    g.fillRect(26, 36, 12, 10);
    g.fillRect(18, 14, 28, 26);
    // Hair
    g.fillStyle(COLORS.JADEN_HAIR, 1);
    g.fillRect(16, 8, 32, 10);
    g.fillRect(16, 16, 5, 14);
    g.fillRect(43, 16, 5, 10);
    // Eyes
    g.fillStyle(0x1f1c24, 1);
    g.fillRect(24, 24, 4, 5);
    g.fillRect(36, 24, 4, 5);
    g.lineStyle(2, 0x56617d, 1);
    g.strokeRect(1, 1, 62, 62);
    g.generateTexture('portrait_jaden', 64, 64);
    g.destroy();
  }

  static makePortraitSeris(scene) {
    const g = this.makeGraphics(scene);
    g.fillStyle(0x131729, 1);
    g.fillRect(0, 0, 64, 64);
    // Military uniform shoulders & silver epaulets
    g.fillStyle(COLORS.SERIS_UNIFORM, 1);
    g.fillRect(10, 44, 44, 20);
    g.fillStyle(COLORS.SERIS_TRIM, 1);
    g.fillRect(10, 44, 12, 4);
    g.fillRect(42, 44, 12, 4);
    g.fillRect(29, 46, 6, 18);
    // Silver hair back
    g.fillStyle(0xcfd0e3, 1);
    g.fillRect(14, 14, 36, 32);
    // Face & long pointed dark elf ears catching firelight
    g.fillStyle(COLORS.SERIS_SKIN, 1);
    g.fillRect(26, 36, 12, 10);
    g.fillRect(19, 15, 26, 24);
    g.fillRect(6, 22, 13, 5);
    g.fillRect(45, 22, 13, 5);
    g.fillStyle(0xa89bc2, 1);
    g.fillRect(6, 22, 5, 2);
    g.fillRect(53, 22, 5, 2);
    // Silver hair bangs
    g.fillStyle(COLORS.SERIS_HAIR, 1);
    g.fillRect(17, 8, 30, 10);
    g.fillRect(17, 16, 5, 18);
    g.fillRect(42, 16, 5, 18);
    // Sharp golden eyes
    g.fillStyle(0xffd24c, 1);
    g.fillRect(24, 24, 5, 4);
    g.fillRect(35, 24, 5, 4);
    g.lineStyle(2, 0x7b8db8, 1);
    g.strokeRect(1, 1, 62, 62);
    g.generateTexture('portrait_seris', 64, 64);
    g.destroy();
  }

  static makeCabinFloorTile(scene) {
    const g = this.makeGraphics(scene);
    g.fillStyle(0x3b281c, 1);
    g.fillRect(0, 0, 32, 32);
    g.fillStyle(0x312016, 1);
    g.fillRect(0, 7, 32, 1);
    g.fillRect(0, 15, 32, 1);
    g.fillRect(0, 23, 32, 1);
    g.fillRect(0, 31, 32, 1);
    g.fillRect(14, 0, 1, 8);
    g.fillRect(26, 8, 1, 8);
    g.fillRect(8, 16, 1, 8);
    g.fillRect(21, 24, 1, 8);
    g.fillStyle(0x473123, 1);
    g.fillRect(2, 2, 10, 2);
    g.fillRect(12, 18, 14, 2);
    g.generateTexture('cabin_floor_tile', 32, 32);
    g.destroy();
  }

  static makeCabinWallBack(scene) {
    const g = this.makeGraphics(scene);
    g.fillStyle(0x291b13, 1);
    g.fillRect(0, 0, 280, 54);
    for (let y = 0; y < 54; y += 9) {
      g.fillStyle(y % 18 === 0 ? 0x332218 : 0x2c1d14, 1);
      g.fillRect(4, y + 1, 272, 7);
      g.fillStyle(0x1c120c, 1);
      g.fillRect(0, y + 8, 280, 1);
    }
    g.fillStyle(0x1f140e, 1);
    g.fillRect(0, 0, 10, 54);
    g.fillRect(270, 0, 10, 54);
    // Stone hearth backing
    g.fillStyle(0x3b3d47, 1);
    g.fillRect(116, 8, 48, 46);
    g.fillStyle(0x2a2c34, 1);
    g.fillRect(124, 22, 32, 32);
    g.generateTexture('cabin_wall_back', 280, 54);
    g.destroy();
  }

  static makeCabinWallSide(scene) {
    const g = this.makeGraphics(scene);
    g.fillStyle(0x241710, 1);
    g.fillRect(0, 0, 16, 190);
    g.fillStyle(0x322117, 1);
    g.fillRect(2, 0, 12, 190);
    for (let y = 0; y < 190; y += 16) {
      g.fillStyle(0x19100b, 1);
      g.fillRect(0, y, 16, 2);
    }
    g.generateTexture('cabin_wall_side', 16, 190);
    g.destroy();
  }

  static makeCabinWindow(scene) {
    const g = this.makeGraphics(scene);
    g.fillStyle(0x1c120c, 1);
    g.fillRect(0, 0, 38, 28);
    g.fillStyle(COLORS.MOONLIGHT_BLUE, 0.85);
    g.fillRect(4, 4, 13, 9);
    g.fillRect(21, 4, 13, 9);
    g.fillRect(4, 15, 13, 9);
    g.fillRect(21, 15, 13, 9);
    g.fillStyle(0xd4e6ff, 0.9);
    g.fillRect(6, 6, 4, 4);
    g.fillRect(23, 6, 4, 4);
    g.generateTexture('cabin_window', 38, 28);
    g.destroy();
  }

  static makeCabinRug(scene) {
    const g = this.makeGraphics(scene);
    g.fillStyle(0x572526, 1);
    g.fillRect(2, 0, 108, 68);
    g.fillStyle(0x733232, 1);
    g.fillRect(8, 6, 96, 56);
    g.lineStyle(2, 0x9c6b3e, 1);
    g.strokeRect(10, 8, 92, 52);
    g.fillStyle(0xb59b7c, 1);
    for (let y = 4; y < 64; y += 6) {
      g.fillRect(0, y, 2, 3);
      g.fillRect(110, y, 2, 3);
    }
    g.generateTexture('cabin_rug', 112, 68);
    g.destroy();
  }

  static makeWoodenCot(scene) {
    const g = this.makeGraphics(scene);
    // Wooden cot legs (46x26)
    g.fillStyle(0x2b1b11, 1);
    g.fillRect(2, 19, 4, 7);
    g.fillRect(40, 19, 4, 7);
    // Timber cot frame
    g.fillStyle(0x4d321f, 1);
    g.fillRect(0, 4, 46, 17);
    // Canvas mattress & rough folded blanket edge
    g.fillStyle(0x7c705f, 1);
    g.fillRect(2, 6, 42, 13);
    g.fillStyle(0x5d4f40, 1);
    g.fillRect(18, 6, 25, 13);
    // Pillow on left end
    g.fillStyle(0xcfc4b0, 1);
    g.fillRect(4, 7, 10, 11);
    g.generateTexture('wooden_cot', 46, 26);
    g.destroy();
  }

  static makeWoodStool(scene) {
    const g = this.makeGraphics(scene);
    // Stool legs (18x16)
    g.fillStyle(0x2e1d12, 1);
    g.fillRect(3, 8, 3, 8);
    g.fillRect(8, 9, 2, 7);
    g.fillRect(12, 8, 3, 8);
    // Round wooden stool seat
    g.fillStyle(0x5e3e26, 1);
    g.fillEllipse(9, 6, 16, 8);
    g.fillStyle(0x734e32, 1);
    g.fillEllipse(9, 5, 14, 6);
    g.generateTexture('wood_stool', 18, 16);
    g.destroy();
  }

  static makeStewPot(scene) {
    const g = this.makeGraphics(scene);
    // Cast-iron stew pot beside fire (16x16)
    g.fillStyle(0x252830, 1);
    g.fillCircle(8, 10, 6);
    g.fillRect(2, 6, 12, 4);
    // Simmering golden-brown stew inside
    g.fillStyle(0xc97b32, 1);
    g.fillEllipse(8, 6, 10, 4);
    // Wooden ladle handle resting in pot
    g.fillStyle(0x8c5c34, 1);
    g.lineStyle(2, 0x8c5c34, 1);
    g.lineBetween(10, 6, 15, 1);
    g.generateTexture('stew_pot', 16, 16);
    g.destroy();
  }

  static makeWoodenBowl(scene) {
    const g = this.makeGraphics(scene);
    g.fillStyle(0x7a4e2d, 1);
    g.fillRect(1, 2, 8, 5);
    g.fillStyle(0xd98a3c, 1);
    g.fillRect(2, 2, 6, 2);
    g.generateTexture('wooden_bowl', 10, 7);
    g.destroy();
  }

  static makeClosedBook(scene) {
    const g = this.makeGraphics(scene);
    g.fillStyle(0x6e4223, 1);
    g.fillRect(0, 1, 10, 6);
    g.fillStyle(0xe8dec3, 1);
    g.fillRect(1, 5, 8, 1);
    g.generateTexture('closed_book', 10, 7);
    g.destroy();
  }

  static makeFireStick(scene) {
    const g = this.makeGraphics(scene);
    g.fillStyle(0x70492c, 1);
    g.fillRect(0, 1, 18, 2);
    g.fillStyle(0xff7b29, 1);
    g.fillRect(0, 1, 3, 2); // glowing ember tip
    g.generateTexture('fire_stick', 18, 3);
    g.destroy();
  }

  static makeWoodCrate(scene) {
    const g = this.makeGraphics(scene);
    g.fillStyle(0x4a311e, 1);
    g.fillRect(0, 0, 24, 24);
    g.fillStyle(0x63432a, 1);
    g.fillRect(2, 2, 20, 12);
    g.fillStyle(0x573a23, 1);
    g.fillRect(2, 15, 20, 7);
    g.fillStyle(0x362214, 1);
    g.fillRect(2, 13, 20, 2);
    g.generateTexture('wood_crate', 24, 24);
    g.destroy();
  }

  static makeWeaponRack(scene) {
    const g = this.makeGraphics(scene);
    g.fillStyle(0x3d2819, 1);
    g.fillRect(4, 4, 4, 28);
    g.fillRect(28, 4, 4, 28);
    g.fillRect(2, 12, 32, 3);
    g.fillRect(2, 22, 32, 3);
    g.fillStyle(0x8892a8, 1);
    g.fillRect(6, 9, 24, 2);
    g.generateTexture('weapon_rack', 36, 32);
    g.destroy();
  }

  static makeWoodenTable(scene) {
    const g = this.makeGraphics(scene);
    g.fillStyle(0x2e1d12, 1);
    g.fillRect(3, 16, 4, 12);
    g.fillRect(37, 16, 4, 12);
    g.fillStyle(0x5c3d26, 1);
    g.fillRect(0, 2, 44, 16);
    g.fillStyle(0x472e1c, 1);
    g.fillRect(0, 15, 44, 3);
    g.fillStyle(0xd9ccb2, 1);
    g.fillRect(8, 6, 16, 6);
    g.fillStyle(0x9e7d3b, 1);
    g.fillRect(31, 5, 5, 6);
    g.generateTexture('wooden_table', 44, 28);
    g.destroy();
  }

  static makeCampfireBase(scene) {
    const g = this.makeGraphics(scene);
    const stones = [
      [3, 10], [8, 14], [15, 15], [22, 14], [26, 10],
      [23, 6], [15, 5], [7, 6]
    ];
    stones.forEach(([sx, sy]) => {
      g.fillStyle(0x505463, 1);
      g.fillCircle(sx, sy, 4);
    });
    g.fillStyle(0x291811, 1);
    g.fillRect(7, 8, 16, 4);
    g.fillRect(9, 6, 12, 6);
    g.fillStyle(COLORS.FIRE_EMBER, 1);
    g.fillRect(10, 8, 10, 5);
    g.generateTexture('campfire_base', 30, 20);
    g.destroy();
  }

  static makeCampfireFlame(scene, key, variant) {
    const g = this.makeGraphics(scene);
    const shift = variant === 0 ? -1 : 1;
    g.fillStyle(COLORS.FIRE_EMBER, 0.95);
    g.fillTriangle(3, 22, 15, 22, 9 + shift, 3);
    g.fillStyle(COLORS.FIRE_WARM, 1);
    g.fillTriangle(4, 22, 14, 22, 9 - shift, 6);
    g.fillStyle(COLORS.FIRE_CORE, 1);
    g.fillTriangle(6, 22, 12, 22, 9 + shift, 11);
    g.generateTexture(key, 18, 24);
    g.destroy();
  }

  static makePineTree(scene) {
    const g = this.makeGraphics(scene);
    g.fillStyle(0x261812, 1);
    g.fillRect(22, 58, 8, 20);
    g.fillStyle(0x0f1f22, 1);
    g.fillTriangle(4, 62, 48, 62, 26, 28);
    g.fillStyle(0x14292c, 1);
    g.fillTriangle(7, 46, 45, 46, 26, 14);
    g.fillStyle(0x1a3538, 1);
    g.fillTriangle(12, 30, 40, 30, 26, 3);
    g.generateTexture('pine_tree', 52, 78);
    g.destroy();
  }

  // Monster Bear multi-part placeholder pieces (ready for Step 2+)
  static makeBearBody(scene) {
    const g = this.makeGraphics(scene);
    g.fillStyle(COLORS.BEAR_HIDE, 1);
    g.fillPoints(
      [
        { x: 10, y: 58 },
        { x: 6, y: 34 },
        { x: 16, y: 12 },
        { x: 38, y: 6 },
        { x: 60, y: 12 },
        { x: 70, y: 34 },
        { x: 66, y: 58 }
      ],
      true
    );
    g.lineStyle(2, COLORS.BEAR_RED_HIGHLIGHT, 1);
    g.strokePoints(
      [
        { x: 16, y: 12 },
        { x: 38, y: 6 },
        { x: 60, y: 12 }
      ],
      false
    );
    g.lineStyle(2, 0x917c82, 0.9);
    g.lineBetween(16, 22, 27, 33);
    g.lineBetween(50, 20, 61, 30);
    g.lineBetween(20, 40, 28, 48);
    g.fillStyle(0xff2a44, 1);
    g.fillTriangle(27, 18, 34, 21, 29, 23);
    g.fillTriangle(49, 18, 42, 21, 47, 23);
    g.generateTexture('bear_body', 76, 64);
    g.destroy();
  }

  static makeBearEmbeddedMan(scene) {
    const g = this.makeGraphics(scene);
    g.fillStyle(0x701423, 0.9);
    g.fillCircle(12, 15, 10);
    g.fillStyle(0xc8c3cf, 1);
    g.fillRect(8, 10, 8, 12);
    g.fillRect(9, 3, 6, 6);
    g.fillRect(3, 12, 5, 3);
    g.fillRect(16, 12, 5, 3);
    g.generateTexture('bear_embedded_man', 24, 26);
    g.destroy();
  }

  static makeBearHalo(scene) {
    const g = this.makeGraphics(scene);
    g.lineStyle(3, COLORS.BEAR_HALO, 1);
    g.beginPath();
    g.arc(18, 7, 14, Phaser.Math.DegToRad(35), Phaser.Math.DegToRad(315), false);
    g.strokePath();
    g.lineStyle(1, 0xff405c, 1);
    g.beginPath();
    g.arc(18, 7, 13, Phaser.Math.DegToRad(50), Phaser.Math.DegToRad(295), false);
    g.strokePath();
    g.generateTexture('bear_halo', 36, 14);
    g.destroy();
  }

  static makeBearChain(scene) {
    const g = this.makeGraphics(scene);
    g.lineStyle(2, 0x6f7587, 1);
    for (let y = 1; y < 22; y += 6) {
      g.strokeRect(2, y, 4, 5);
    }
    g.lineBetween(2, 22, 2, 25);
    g.lineBetween(6, 22, 5, 24);
    g.generateTexture('bear_chain', 8, 26);
    g.destroy();
  }

  static makeSoftLightMask(scene) {
    const canvasTex = scene.textures.createCanvas('soft_light_mask', 256, 256);
    const ctx = canvasTex.context;
    const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.45, 'rgba(255, 255, 255, 0.55)');
    grad.addColorStop(0.78, 'rgba(255, 255, 255, 0.16)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    canvasTex.refresh();
  }

  static makeActorShadow(scene) {
    const g = this.makeGraphics(scene);
    g.fillStyle(0x000000, 0.42);
    g.fillEllipse(13, 5, 24, 8);
    g.generateTexture('actor_shadow', 26, 10);
    g.destroy();
  }

  static makeSparkParticle(scene) {
    const g = this.makeGraphics(scene);
    g.fillStyle(0xffffff, 1);
    g.fillRect(0, 0, 4, 4);
    g.generateTexture('spark_particle', 4, 4);
    g.destroy();
  }
}
