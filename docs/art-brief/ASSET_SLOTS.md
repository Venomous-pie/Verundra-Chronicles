# Asset Slots Reference (`src/config/assetManifest.js`)

Drop PNGs / Aseprite exports into `public/<Drop Path>` and set `path` in `src/config/assetManifest.js`.

## 1. Portraits (512x512 LANCZOS, `LINEAR` filter)
| Key | Size | Tier | Status | Drop Path |
|---|---|---|---|---|
| `portrait_seris_neutral` | 512x512 | 1 | READY | `public/assets/portraits/dark_elf/darkelf_neutral.png` |
| `portrait_seris_serious` | 512x512 | 1 | READY | `public/assets/portraits/dark_elf/darkelf_serious.png` |
| `portrait_seris_smile` | 512x512 | 1 | READY | `public/assets/portraits/dark_elf/darkelf_smile.png` |
| `portrait_seris_alarmed` | 512x512 | 1 | READY | `public/assets/portraits/dark_elf/darkelf_alarmed.png` |
| `portrait_seris_injured` | 512x512 | 3 | READY | `public/assets/portraits/dark_elf/darkelf_injured.png` |
| `portrait_seris_transformation` | 512x512 | 3 | READY | `public/assets/portraits/dark_elf/darkelf_tranformation.png` |
| `portrait_jaden_neutral` | 512x512 | 1 | NEEDED | `public/assets/portraits/jaden/jaden_neutral.png` |
| `portrait_jaden_hoarse` | 512x512 | 1 | NEEDED | `public/assets/portraits/jaden/jaden_hoarse.png` |
| `portrait_jaden_confused` | 512x512 | 1 | NEEDED | `public/assets/portraits/jaden/jaden_confused.png` |
| `portrait_jaden_shocked` | 512x512 | 1 | NEEDED | `public/assets/portraits/jaden/jaden_shocked.png` |
| `portrait_jaden_relieved` | 512x512 | 1 | NEEDED | `public/assets/portraits/jaden/jaden_relieved.png` |
| `portrait_jaden_determined` | 512x512 | 2 | NEEDED | `public/assets/portraits/jaden/jaden_determined.png` |
| `portrait_jaden_faint` | 512x512 | 2 | NEEDED | `public/assets/portraits/jaden/jaden_faint.png` |

## 2. Chibi Character Spritesheets
| Key | Frame Size | Frames (Tier 1 / Total) | Pivot | Tier | Drop Path |
|---|---|---|---|---|---|
| `seris` | 48x48 | 41 Tier 1 / 63+ total | `[0.5, 44/48]` | 1-3 | `public/assets/characters/seris/seris.png` |
| `jaden` | 48x48 | 31 Tier 1 / 40+ total | `[0.5, 44/48]` | 1-2 | `public/assets/characters/jaden/jaden.png` |
| `bear_body` | 128x112 | 30+ (idle, walk, swipe, charge, slam, haloPulse, stagger, hurt, roar) | `[0.5, 106/112]` | 2-3 | `public/assets/characters/bear/bear_body.png` |
| `bear_embedded_man` | 24x26 | 1+ | `[0.5, 0.5]` | 2 | `public/assets/characters/bear/bear_embedded_man.png` |
| `bear_halo` | 36x14 | 1+ | `[0.5, 0.5]` | 2 | `public/assets/characters/bear/bear_halo.png` |
| `bear_chain` | 8x26 | 1 | `[0.5, 0]` | 2 | `public/assets/characters/bear/bear_chain.png` |

## 3. World, Props & Tiles (16px grid, optional `_n.png` normal maps)
| Key | Size | Pivot | Tier | Drop Path |
|---|---|---|---|---|
| `cabin_floor_tile` | 32x32 | `[0, 0]` | 1 | `public/assets/tiles/cabin_floor_tile.png` |
| `cabin_wall_back` | 280x54 | `[0.5, 1.0]` | 1 | `public/assets/props/cabin_wall_back.png` |
| `cabin_wall_side` | 16x190 | `[0.5, 0]` | 1 | `public/assets/props/cabin_wall_side.png` |
| `cabin_window` | 38x28 | `[0.5, 1.0]` | 1 | `public/assets/props/cabin_window.png` |
| `cabin_rug` | 112x68 | `[0.5, 0.5]` | 1 | `public/assets/props/cabin_rug.png` |
| `wooden_cot` | 46x26 | `[0.5, 1.0]` (sortOffset -6) | 1 | `public/assets/props/wooden_cot.png` |
| `wood_stool` | 18x16 | `[0.5, 1.0]` (sortOffset -5) | 1 | `public/assets/props/wood_stool.png` |
| `wood_crate` | 24x24 | `[0.5, 1.0]` | 1 | `public/assets/props/wood_crate.png` |
| `weapon_rack` | 36x32 | `[0.5, 1.0]` | 1 | `public/assets/props/weapon_rack.png` |
| `wooden_table` | 44x28 | `[0.5, 1.0]` | 1 | `public/assets/props/wooden_table.png` |
| `campfire_base` | 30x20 | `[0.5, 1.0]` | 1 | `public/assets/props/campfire_base.png` |
| `campfire_flame_1` | 18x24 | `[0.5, 1.0]` | 1 | `public/assets/props/campfire_flame_1.png` |
| `campfire_flame_2` | 18x24 | `[0.5, 1.0]` | 1 | `public/assets/props/campfire_flame_2.png` |
| `stew_pot` | 16x16 | `[0.5, 1.0]` | 1 | `public/assets/props/stew_pot.png` |
| `wooden_bowl` | 10x7 | `[0.5, 0.5]` | 1 | `public/assets/props/wooden_bowl.png` |
| `closed_book` | 10x7 | `[0.5, 0.5]` | 1 | `public/assets/props/closed_book.png` |
| `fire_stick` | 18x3 | `[1, 0.5]` | 1 | `public/assets/props/fire_stick.png` |
| `pine_tree` | 52x78 | `[0.5, 1.0]` | 1 | `public/assets/props/pine_tree.png` |

## 4. VFX Sheets & Skill Icons (Tier 2-3, future Phases 5-8)
| Key | Size | Frames | Tier | Drop Path |
|---|---|---|---|---|
| `vfx_slash_arcs` | 48x48 | 4 (basic x3 + crescent) | 2 | `public/assets/vfx/slash_arcs.png` |
| `vfx_hit_sparks` | 24x24 | 4 | 2 | `public/assets/vfx/hit_sparks.png` |
| `vfx_dust_puff` | 16x16 | 4 | 2 | `public/assets/vfx/dust_puff.png` |
| `vfx_bear_halo_shard` | 12x12 | 1 | 3 | `public/assets/vfx/bear_halo_shard.png` |
| `ui_skill_icons` | 24x24 | 6 (Q, E, Space, R, Passives x2) | 3 | `public/assets/ui/skill_icons.png` |

