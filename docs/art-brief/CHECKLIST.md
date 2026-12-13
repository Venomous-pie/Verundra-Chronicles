# Overhaul Progress Checklist

## Phase 0: Foundation & Decisions
- [x] Verify Phaser version (`3.90.0`) and APIs (`Light2D`, `postFX`, `createFromAseprite`, `add.particles`, `setSkew`, `NineSlice`)
- [x] Keep 1280x720 canvas / 640x360 world (`WORLD_ZOOM = 2`)
- [x] Fix `SERIS_*` palette constants & create `public/assets/palette.json`
- [x] Typed `ASSET_MANIFEST` + tolerant `BootScene` loader
- [x] `AnimRegistry` + `AnimController` skeleton
- [x] `DebugOverlay` (`F3`)
- [x] `tools/` scripts scaffold (`prep_portraits.py`, `frames_to_sheet.py`, `palette_lock.py`, `chroma_key.py`, `make_normal.md`, `validate_assets.mjs`)
- [x] `npm run build` passes

## Phase 1: Real Portraits & Dialogue UI
- [x] Originals backed up to `source/portraits/dark_elf/`; 512x512 (and 256x256) runtime copies in `public/assets/portraits/dark_elf/`
- [x] `portrait_seris_<expr>` wired with `LINEAR` filter + debug toggle (`P`) for 512 vs 256 look
- [x] All `say()` lines in `prologueScript.js` mapped to expressions (dialogue text unchanged)
- [x] Bundled pixel font (`BitmapFont`) + 9-slice dialogue frame + bobbing pixel arrow + crossfade/slide-in/breathing
- [x] `npm run build` passes

## Phase 2: 2.5D Rendering Core
- [x] `LightingSystem` upgraded to `Light2D` (WebGL) with Canvas fallback, keeping exact public API
- [x] `FxController` (`postFX` bloom, vignette, color grading, WebGL only)
- [x] `DepthManager` `sortY` (`sortOffset`) + `OcclusionFader`
- [x] Contact + cast shadows (`setSkew` away from dominant light)
- [x] `npm run build` passes

## Phase 3 & 4: World Atmosphere, Camera, Hooks & AnimViewerScene
- [x] Vertical cabin wall faces, overhead beams/rafters with `OcclusionFader`, moonbeam shaft, dust motes, steam, embers
- [x] `Juice.js` + `TimeScaleController.js`
- [x] Letterbox bars + dialogue push-in + `earFirelightGlint` pan
- [x] All 16 `onStart` hooks wired to `AnimController` clips + procedural juice
- [x] `AnimViewerScene` (`?debug` URL flag)
- [x] `ASSET_SLOTS.md` generated & `validate_assets.mjs` passes
- [x] `npm run build` passes

## Phases 5-8: Bear Rig, Forest Clearing, Combat Kit & Raijin Finale
- [x] `MonsterBear` multi-part rig (`bear_body`, `bear_embedded_man`, `bear_halo` + Light2D flare, 4x damped pendulum `bear_chain`)
- [x] Scene 2 wall smash in `CabinScene` chaining directly to `ForestScene`
- [x] `ForestScene` clearing, atmosphere, foreground silhouette foliage, and Scene 3 cutscene (midair catch, bear charge, Jaden sacrifice)
- [x] `DarkElfPlayer`, `CombatManager`, `SkillSystem` (3-hit combo, Stormbrand Edge, Anchor Release, Voltaic Lunge `Q`, Arc Crescent `E`, Tempest Ward `SPACE` + Perfect Counter, Raijin `R`)
- [x] `MonsterBear` Phase 1/2 AI, 4 telegraphed attacks, 1 HP Undying Halo floor
- [x] Soul Knight-style Combat HUD in `UIScene` (HP/Anchor/Raijin bars, hex skill badges, Boss HP bar)
- [x] Raijin execution (`0.35s` convergence, `360px` blink-slash, `0.65s` freeze-frame, halo shatter, bear split/dust, pale rising ash, dawn transition, epilogue, End of Prologue card)
- [x] `npm run build` passes
