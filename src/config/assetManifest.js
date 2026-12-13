/**
 * Central Typed Asset Manifest.
 * Supports:
 *   - type: 'image'    -> static PNG (optional `normal` map, `filter: 'linear'`)
 *   - type: 'sheet'    -> spritesheet (`frameWidth`, `frameHeight`, `anims`)
 *   - type: 'aseprite' -> Aseprite PNG + JSON (`path`, `json`)
 *   - path: null       -> falls back to PlaceholderFactory texture of `width` x `height`
 */
export const ASSET_MANIFEST = {
  // === Real Portraits (512x512 LANCZOS, LINEAR filter) ===
  portrait_seris_neutral: {
    type: 'image',
    path: 'assets/portraits/dark_elf/darkelf_neutral.png',
    filter: 'linear',
    tier: 1,
    width: 512,
    height: 512
  },
  portrait_seris_serious: {
    type: 'image',
    path: 'assets/portraits/dark_elf/darkelf_serious.png',
    filter: 'linear',
    tier: 1,
    width: 512,
    height: 512
  },
  portrait_seris_smile: {
    type: 'image',
    path: 'assets/portraits/dark_elf/darkelf_smile.png',
    filter: 'linear',
    tier: 1,
    width: 512,
    height: 512
  },
  portrait_seris_alarmed: {
    type: 'image',
    path: 'assets/portraits/dark_elf/darkelf_alarmed.png',
    filter: 'linear',
    tier: 1,
    width: 512,
    height: 512
  },
  portrait_seris_injured: {
    type: 'image',
    path: 'assets/portraits/dark_elf/darkelf_injured.png',
    filter: 'linear',
    tier: 3,
    width: 512,
    height: 512
  },
  // Intentional filename preserved: darkelf_tranformation.png
  portrait_seris_transformation: {
    type: 'image',
    path: 'assets/portraits/dark_elf/darkelf_tranformation.png',
    filter: 'linear',
    tier: 3,
    width: 512,
    height: 512
  },

  // Jaden portrait slots (awaiting owner art; fall back to placeholder)
  portrait_jaden_neutral: { type: 'image', path: null, filter: 'linear', tier: 1, width: 64, height: 64 },
  portrait_jaden_hoarse: { type: 'image', path: null, filter: 'linear', tier: 1, width: 64, height: 64 },
  portrait_jaden_confused: { type: 'image', path: null, filter: 'linear', tier: 1, width: 64, height: 64 },
  portrait_jaden_shocked: { type: 'image', path: null, filter: 'linear', tier: 1, width: 64, height: 64 },
  portrait_jaden_relieved: { type: 'image', path: null, filter: 'linear', tier: 1, width: 64, height: 64 },
  portrait_jaden_determined: { type: 'image', path: null, filter: 'linear', tier: 2, width: 64, height: 64 },
  portrait_jaden_faint: { type: 'image', path: null, filter: 'linear', tier: 2, width: 64, height: 64 },

  // Legacy portrait fallback keys
  portrait_jaden: { type: 'image', path: null, width: 64, height: 64 },
  portrait_seris: { type: 'image', path: 'assets/portraits/dark_elf/darkelf_neutral.png', filter: 'linear', width: 512, height: 512 },

  // === Chibi Character Spritesheets ===
  seris: {
    type: 'sheet',
    path: 'assets/characters/seris/seris.png',
    frameWidth: 48,
    frameHeight: 48,
    pivot: [0.5, 44 / 48],
    tier: 1,
    width: 48,
    height: 48,
    anims: {
      seated_readIdle: { start: 0, end: 2, frameRate: 4, repeat: -1 },
      seated_turnPage: { start: 3, end: 6, frameRate: 10, repeat: 0 },
      seated_lookUp: { start: 7, end: 8, frameRate: 8, repeat: 0 },
      seated_bookCloseOnFinger: { start: 9, end: 12, frameRate: 10, repeat: 0 },
      seated_glanceDown: { start: 13, end: 15, frameRate: 8, repeat: 0 },
      seated_pokeFire: { start: 16, end: 19, frameRate: 9, repeat: 0 },
      seated_ladle: { start: 20, end: 24, frameRate: 10, repeat: 0 },
      seated_holdOutBowl: { start: 25, end: 26, frameRate: 4, repeat: -1 },
      seated_setBookDown: { start: 27, end: 30, frameRate: 9, repeat: 0 },
      snapToFeet: { start: 31, end: 34, frameRate: 18, repeat: 0 },
      standing_idle: { start: 35, end: 37, frameRate: 4, repeat: -1 },
      drawSwordHalf: { start: 38, end: 40, frameRate: 12, repeat: 0 },
      idle: { start: 41, end: 44, frameRate: 5, repeat: -1 },
      run: { start: 45, end: 50, frameRate: 12, repeat: -1 },
      attack1: { start: 51, end: 54, frameRate: 18, repeat: 0, events: { hit: 2, cancel: 3 } },
      attack2: { start: 55, end: 58, frameRate: 18, repeat: 0, events: { hit: 2, cancel: 3 } },
      attack3: { start: 59, end: 62, frameRate: 16, repeat: 0, events: { hit: 2, cancel: 3 } }
    }
  },
  jaden: {
    type: 'sheet',
    path: 'assets/characters/jaden/jaden.png',
    frameWidth: 48,
    frameHeight: 48,
    pivot: [0.5, 44 / 48],
    tier: 1,
    width: 48,
    height: 48,
    anims: {
      lying_idle: { start: 0, end: 2, frameRate: 3, repeat: -1 },
      lying_cough: { start: 3, end: 5, frameRate: 10, repeat: 0 },
      lying_patPockets: { start: 6, end: 9, frameRate: 10, repeat: 1 },
      struggleSitUp: { start: 10, end: 15, frameRate: 9, repeat: 0 },
      sitting_idle: { start: 16, end: 18, frameRate: 4, repeat: -1 },
      sitting_stareFire: { start: 19, end: 21, frameRate: 4, repeat: -1 },
      sitting_takeBowl: { start: 22, end: 24, frameRate: 8, repeat: 0 },
      sitting_eat: { start: 25, end: 28, frameRate: 8, repeat: -1 },
      sitting_spoonStop: { start: 29, end: 30, frameRate: 6, repeat: 0 },
      idle: { start: 31, end: 33, frameRate: 4, repeat: -1 },
      run: { start: 34, end: 39, frameRate: 11, repeat: -1 }
    }
  },

  // === Legacy Placeholder Pose Keys (used while chibi sheets are null) ===
  jaden_sleeping: { path: null, width: 30, height: 18, tier: 1 },
  jaden_sitting: { path: null, width: 22, height: 26, tier: 1 },
  jaden_eating: { path: null, width: 22, height: 26, tier: 1 },
  jaden_standing: { path: null, width: 22, height: 32, tier: 2 },

  seris_reading: { path: null, width: 24, height: 30, tier: 1 },
  seris_book_closed: { path: null, width: 24, height: 30, tier: 1 },
  seris_seated_empty: { path: null, width: 24, height: 30, tier: 1 },
  seris_standing: { path: null, width: 24, height: 34, tier: 1 },
  seris_combat: { path: null, width: 26, height: 34, tier: 2 },
  seris_anchor: { path: null, width: 28, height: 36, tier: 3 },

  // === Cabin Environment & Props (16px grid) ===
  cabin_floor_tile: { type: 'image', path: null, width: 32, height: 32, tier: 1 },
  cabin_wall_back: { type: 'image', path: null, width: 280, height: 54, pivot: [0.5, 1.0], tier: 1 },
  cabin_wall_side: { type: 'image', path: null, width: 16, height: 190, pivot: [0.5, 0], tier: 1 },
  cabin_window: { type: 'image', path: null, width: 38, height: 28, sortOffset: 10, tier: 1 },
  cabin_rug: { type: 'image', path: null, width: 112, height: 68, tier: 1 },
  wooden_cot: { type: 'image', path: null, width: 46, height: 26, pivot: [0.5, 1.0], sortOffset: -6, tier: 1 },
  wood_stool: { type: 'image', path: null, width: 18, height: 16, pivot: [0.5, 1.0], sortOffset: -5, tier: 1 },
  wood_crate: { type: 'image', path: null, width: 24, height: 24, pivot: [0.5, 1.0], tier: 1 },
  weapon_rack: { type: 'image', path: null, width: 36, height: 32, pivot: [0.5, 1.0], tier: 1 },
  wooden_table: { type: 'image', path: null, width: 44, height: 28, pivot: [0.5, 1.0], tier: 1 },
  campfire_base: { type: 'image', path: null, width: 30, height: 20, pivot: [0.5, 1.0], tier: 1 },
  campfire_flame_1: { type: 'image', path: null, width: 18, height: 24, tier: 1 },
  campfire_flame_2: { type: 'image', path: null, width: 18, height: 24, tier: 1 },
  stew_pot: { type: 'image', path: null, width: 16, height: 16, tier: 1 },
  wooden_bowl: { type: 'image', path: null, width: 10, height: 7, tier: 1 },
  closed_book: { type: 'image', path: null, width: 10, height: 7, tier: 1 },
  fire_stick: { type: 'image', path: null, width: 18, height: 3, tier: 1 },
  pine_tree: { type: 'image', path: null, width: 52, height: 78, pivot: [0.5, 1.0], tier: 1 },

  // === Monster Bear Multi-Part Rig (Tier 2) ===
  bear_body: {
    type: 'sheet',
    path: 'assets/characters/bear/bear_body.png',
    frameWidth: 128,
    frameHeight: 112,
    pivot: [0.5, 106 / 112],
    width: 128,
    height: 112,
    tier: 2,
    anims: {
      idle_breathe: { start: 0, end: 2, frameRate: 4, repeat: -1 },
      walk: { start: 3, end: 6, frameRate: 8, repeat: -1 },
      swipe: { start: 7, end: 9, frameRate: 10, repeat: 0 },
      charge: { start: 7, end: 9, frameRate: 12, repeat: -1 },
      slam: { start: 10, end: 11, frameRate: 8, repeat: 0 },
      haloPulse: { start: 10, end: 11, frameRate: 6, repeat: 0 },
      stagger: { start: 0, end: 1, frameRate: 4, repeat: -1 },
      phase2Roar: { start: 10, end: 11, frameRate: 6, repeat: 0 }
    }
  },
  bear_embedded_man: { type: 'image', path: 'assets/characters/bear/bear_embedded_man.png', width: 24, height: 26, tier: 2 },
  bear_halo: { type: 'image', path: 'assets/characters/bear/bear_halo.png', width: 36, height: 14, tier: 2 },
  bear_chain: { type: 'image', path: 'assets/characters/bear/bear_chain.png', width: 8, height: 26, pivot: [0.5, 0], tier: 2 },

  // === Utility / Lighting / VFX ===
  soft_light_mask: { path: null, width: 256, height: 256, tier: 1 },
  actor_shadow: { path: null, width: 26, height: 10, tier: 1 },
  spark_particle: { path: null, width: 4, height: 4, tier: 1 }
};
