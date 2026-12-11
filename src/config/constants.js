export const SCREEN_WIDTH = 1280;
export const SCREEN_HEIGHT = 720;

// World runs at 2x pixel-art zoom (640x360 visible viewport)
export const WORLD_ZOOM = 2;
export const VIEW_WIDTH = SCREEN_WIDTH / WORLD_ZOOM;   // 640
export const VIEW_HEIGHT = SCREEN_HEIGHT / WORLD_ZOOM; // 360

export const DEPTH = {
  FLOOR: -1000,
  FLOOR_DECAL: -900,
  SHADOW: -800,
  // Dynamic 2.5D objects use their world base Y (roughly 0..600)
  OVERHEAD_VFX: 2000,
  LIGHT_GLOW: 4500,
  DARKNESS_OVERLAY: 5000,
  LIGHTNING_FLASH: 5100
};

export const COLORS = {
  NIGHT_DARKNESS: 0x050713,
  NIGHT_ALPHA: 0.86,
  MOONLIGHT_BLUE: 0x6f9ceb,
  FIRE_CORE: 0xfff0a8,
  FIRE_WARM: 0xff8c3b,
  FIRE_EMBER: 0xe04819,
  JADEN_TUNIC: 0xd8cfc0,
  JADEN_HAIR: 0x2a2321,
  SERIS_SKIN: 0x7b748f,
  SERIS_HAIR: 0xe8e6f2,
  SERIS_UNIFORM: 0x1a233b,
  SERIS_TRIM: 0xc5cee0,
  LIGHTNING_CYAN: 0x5ceeff,
  ANCHOR_GOLD: 0xffd24c,
  BEAR_HIDE: 0x1b171c,
  BEAR_RED_HIGHLIGHT: 0xd91e36,
  BEAR_HALO: 0xb8142c
};
