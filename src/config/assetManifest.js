/**
 * Central Asset Manifest.
 * Keep `path: null` to auto-generate clean placeholder pixel textures in BootScene.
 * To swap in real pixel art later, drop PNGs into `public/assets/sprites/`
 * and set `path: 'assets/sprites/<filename>.png'`.
 */
export const ASSET_MANIFEST = {
  // Characters — Jaden Lancrest
  jaden_sleeping: { path: null, width: 30, height: 18 },
  jaden_sitting: { path: null, width: 22, height: 26 },
  jaden_eating: { path: null, width: 22, height: 26 },
  jaden_standing: { path: null, width: 22, height: 32 },

  // Characters — Dark Elf
  seris_reading: { path: null, width: 24, height: 30 },
  seris_book_closed: { path: null, width: 24, height: 30 },
  seris_seated_empty: { path: null, width: 24, height: 30 },
  seris_standing: { path: null, width: 24, height: 34 },
  seris_combat: { path: null, width: 26, height: 34 },
  seris_anchor: { path: null, width: 28, height: 36 },

  // Dialogue portraits (shown in UIScene dialogue box)
  portrait_jaden: { path: null, width: 64, height: 64 },
  portrait_seris: { path: null, width: 64, height: 64 },

  // Cabin environment & props
  cabin_floor_tile: { path: null, width: 32, height: 32 },
  cabin_wall_back: { path: null, width: 280, height: 54 },
  cabin_wall_side: { path: null, width: 16, height: 190 },
  cabin_window: { path: null, width: 38, height: 28 },
  cabin_rug: { path: null, width: 112, height: 68 },
  wooden_cot: { path: null, width: 46, height: 26 },
  wood_stool: { path: null, width: 18, height: 16 },
  wood_crate: { path: null, width: 24, height: 24 },
  weapon_rack: { path: null, width: 36, height: 32 },
  wooden_table: { path: null, width: 44, height: 28 },
  campfire_base: { path: null, width: 30, height: 20 },
  campfire_flame_1: { path: null, width: 18, height: 24 },
  campfire_flame_2: { path: null, width: 18, height: 24 },
  stew_pot: { path: null, width: 16, height: 16 },
  wooden_bowl: { path: null, width: 10, height: 7 },
  closed_book: { path: null, width: 10, height: 7 },
  fire_stick: { path: null, width: 18, height: 3 },
  pine_tree: { path: null, width: 52, height: 78 },

  // Monster Bear multi-part rig (used starting Step 2, registered here for easy replacement)
  bear_body: { path: null, width: 76, height: 64 },
  bear_embedded_man: { path: null, width: 24, height: 26 },
  bear_halo: { path: null, width: 36, height: 14 },
  bear_chain: { path: null, width: 8, height: 26 },

  // Utility / lighting textures
  soft_light_mask: { path: null, width: 256, height: 256 },
  actor_shadow: { path: null, width: 26, height: 10 },
  spark_particle: { path: null, width: 4, height: 4 }
};
