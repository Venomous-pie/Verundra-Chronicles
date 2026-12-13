# MASTER PROMPT — Verundra Chronicles 2.5D visual overhaul

**You are the lead Phaser 3 developer on this project. This single file is your complete assignment. Read it fully, open every image in `references/`, then carry out the work below end to end in this one session.**

## 0. What you are doing, in one paragraph
Upgrade the graphics, lighting, animation system and dialogue presentation of the existing Phaser 3 + Vite prototype *Verundra Chronicles* (a 2.5D top-down pixel-art action-RPG prologue) from "AI slop" to a polished 2.5D look: Soul Knight-style **chibi in-game sprites**, detailed **dialogue portraits** (the owner's real dark-elf portraits), real **Light2D lighting with shadows**, a proper **animation system**, and Soul Knight-style readability. You work inside the existing repo (the project root contains `package.json`, `src/`, `public/`, `PLAN.md`). The rest of this file is the detailed spec ("the Brief"); where this directive and the Brief differ, this directive wins.

## 1. Files you have
| Path | Role |
|---|---|
| `PROMPT.md` (this file) | Directive + full Brief (sections §0–§12 below) |
| `references/A1…A5_seris_*.jpg` | Canonical Seris portraits (smile, serious, neutral, injured, transformation). The repo's `public/assets/portraits/dark_elf/*.png` are the transparent originals (plus `alarmed`). |
| `references/B_cabin_manga.jpg` | Cabin interior studies (beams, cobwebs, planks, shelf). Its Seris design is **not canonical**. |
| `references/C_jaden_intro_manga.jpg` | Jaden's look + optional opening cinematic panels |
| `references/D…J` | Soul Knight UI/gameplay/sprites, boss with halo, forest mood, chibi sheets, lobby layout — **style references only, never copy or trace** |

Place this folder in the repo as `docs/art-brief/` if it is not there already, so it stays with the project.

## 2. How to work (operating mode for this single run)
1. **Read & study first:** read the Brief completely; view every reference image; then inspect the repo (`package.json` / `npm ls phaser` for the real Phaser version, `src/**`). Where the repo differs from §1 of the Brief, trust the repo and note the difference.
2. **Do not ask questions up front.** Make reasonable assumptions, write them in `docs/art-brief/ASSUMPTIONS.md`, and keep going. Only the items in "Blocked on the owner" (§5 below) wait until the end.
3. **Execute Phases 0 → 2 completely** (foundation, real portraits + UI, 2.5D rendering core). They need no new art and must be fully working at the end.
4. **Execute Phases 3 → 4 as far as possible without art:** build the full pipeline (typed manifest, loader with fallbacks, `AnimRegistry`, `AnimController`, occlusion/overhead layers, cutscene hook → animation wiring for all 16 hooks, camera/letterbox/juice, atmosphere particles, cast shadows) so that **dropping a PNG/Aseprite sheet into `public/assets/...` and setting its manifest entry is all that is needed**. Where art is missing, keep the existing placeholders (do **not** hand-draw characters with code — Brief rule 1).
5. Build **`AnimViewerScene`** (`?debug` URL flag): pick character → clip → play/pause/step, toggle lights/shadows/normals, cycle portrait expressions, jump to any scene. Build the `tools/` scripts from §8.4 (at minimum `prep_portraits.py`, `frames_to_sheet.py`, `palette_lock.py`, `validate_assets.mjs`).
6. Write `docs/art-brief/ANIMATION_REFERENCE_NOTES.md` (per Brief §5.8) and `docs/art-brief/ART_BIBLE.md` (palette JSON + style rules) from the references.
7. Keep `docs/art-brief/CHECKLIST.md` updated as you finish each Brief phase item. Run `npm run build` after each phase; fix errors before moving on.
8. **Do not stop between phases** unless the build is broken and you cannot fix it. Phases 5–8 (bear, forest, skills, finale) are *future work*: do not implement gameplay for them now, but make sure the systems you build (lighting, `AnimController`, `Juice`, `FxController`, shadows) are reusable for them.

## 3. Hard rules (summary — the Brief has the full list)
* No hand-drawn characters/monsters/detailed props from `Graphics`/canvas code. Real PNG/spritesheet assets only; procedural code is allowed for lightning, telegraph decals, afterimages, particles, flashes, damage numbers (Brief §5.4).
* Never change dialogue text, hook names, combat numbers, or the skill kit (Appendix A).
* The game must boot and play Scene 1 with **any asset missing** (warn in console, never crash).
* World stays **1280×720 canvas, zoom 2 → 640×360 world** (Brief §4.0).
* Study references for style/timing only; Soul Knight is a commercial game — never copy its assets.
* Verify every Phaser API against the installed version before using it (Light2D, `postFX`, `createFromAseprite`, particles, skew).
* Performance target: 60 fps on an integrated GPU / ~8 GB RAM laptop.

## 4. Definition of done for THIS run
☐ Scene 1 plays start-to-end exactly as scripted, now with: real Seris portraits (expression-mapped, crisp, pre-resized to 512 px, filter handled) · pixel font + 9-slice dialogue UI · Light2D lighting with fire flicker, moon light, lightning/dawn APIs preserved · contact + cast shadows · y-sort with `sortY` and overhead occlusion fading · letterbox + dialogue push-in · atmosphere (embers, dust motes, steam, light shaft) · all 16 hooks wired to `AnimController` clips with graceful fallback and procedural juice · typed manifest/loader/`AnimRegistry` · `AnimViewerScene` · `tools/` scripts · docs files above · `npm run build` passes.
☐ Placeholder art still shows where sprites are missing, but every slot is documented in a generated `docs/art-brief/ASSET_SLOTS.md` (key, size, frames, pivot, tier, file path to drop it at).

## 5. Final report (end of your run) — use exactly these headings
1. **Done** (bullet list by phase) · 2. **How to test** (commands/keys/URL flags) · 3. **Deviations & assumptions** · 4. **Blocked on the owner**: the art still needed, ordered by tier (Jaden portrait set; chibi sheets for Jaden/Seris/Bear; props/tiles; VFX sheets; icons), each pointing to its row in `ASSET_SLOTS.md`; plus the decision "include the optional opening cinematic (§7.0)? yes/no" · 5. **Suggested next prompt** for Phases 5–8.

---
# THE BRIEF (full specification)
# Verundra Chronicles — 2.5D Visual & Animation Overhaul  (Revision 2)
> **Revision 2** incorporates the owner's reference images (Soul Knight-style chibi sprites, manga cabin/intro pages, an atmospheric forest reference). Where this revision changes an earlier decision it is already applied in the sections below; §3.5 explains *why*. **Key change: in-game sprites are chibi (Soul Knight proportions) while dialogue portraits stay detailed — so the world stays 640×360 and character art gets much cheaper to produce.**

### Implementation brief for the AI developer (self-contained — you cannot open the project zip, so everything you need is here)

---

## 0. READ THIS FIRST — Rules of engagement

You are being asked to upgrade the **graphics, lighting, animation and dialogue presentation** of an existing Phaser 3 prototype. The current look is bad ("AI slop") and the owner wants a real **2.5D pixel-art** look that matches the quality of the character portraits they already have.

**Hard rules**

1. **Do NOT hand-draw characters, monsters or detailed props with `Phaser.GameObjects.Graphics` / canvas code.** That is exactly what produced the current ugly result (see §2). Characters, props and tiles must come from real PNG/spritesheet assets supplied by the owner. Code is for *lighting, shadows, particles, post-FX, camera, animation playback, juice, UI* — things code does well.
2. **Never change the dialogue text, the combat numbers, or the skill kit.** Those are final (summarised in Appendix A). You only change how things *look, move and feel*.
3. **Everything must keep booting when an asset is missing.** The project is manifest-driven; a missing PNG must fall back to the old placeholder and `console.warn` — never crash.
4. **Work in phases (§10). After each phase: build must run, then STOP and report** with a short checklist of what changed, what to test, and what assets you still need. Do not start the next phase until told.
5. **If an asset you need isn't provided, ask for it** (use the asset specs in §5/§9). Don't invent substitutes silently.
6. **Don't silently deviate from this brief.** If something is impossible with the installed Phaser version, say so and propose the closest alternative.
7. Check the installed Phaser version first (`node_modules/phaser/package.json`; `package.json` says `^3.85.0`). Several APIs below (Light2D normal maps, `postFX`, `anims.createFromAseprite`, new particle emitter API) need **≥ 3.60**. Verify each API against the installed version's docs before relying on it.
8. Target hardware: ordinary laptops with **integrated GPUs and ~8 GB RAM**. Keep to the budgets in §4.9.

**Owner's goals (in their words, cleaned up):** the graphics look like AI slop; they want proper **2.5D graphics**, characters that match their supplied face portraits, and **animation inspired by reference material they will supply** (see §5.8 and §12).

---

## 1. Project snapshot (what exists today)

**Stack:** Phaser 3 (`^3.85.0`) + Vite 5, ES modules, no TypeScript. `npm run dev | build | preview`.
**Genre/scope:** 2.5D top-down pixel-art action-RPG **prologue** (one short story + a boss fight).
**Current build state:** only **Step 1 of 7** is implemented: the night-cabin dialogue cutscene (Scene 1). Scenes 2–4 (bear smash, forest, playable boss fight, Raijin finale) are *designed* but not built yet. The art/animation system you create must be reusable for them.

### 1.1 Folder tree (existing → planned)

```text
Verundra-Chronicles/
├── index.html                  # canvas container, CSS image-rendering: pixelated
├── package.json  vite.config.js  PLAN.md  .gitignore
├── public/assets/
│   ├── portraits/dark_elf/     # 6 REAL portraits, 2048x2048 RGBA (see §6)
│   │   darkelf_neutral.png  darkelf_serious.png  darkelf_smile.png
│   │   darkelf_alarmed.png  darkelf_injured.png  darkelf_tranformation.png  (sic: typo in filename)
│   └── sprites/README.md       # empty otherwise — all in-game art is currently procedural
└── src/
    ├── main.js                 # Phaser.Game bootstrap
    ├── config/constants.js     # sizes, DEPTH, COLORS
    ├── config/assetManifest.js # texture key -> { path|null, width, height }
    ├── gfx/PlaceholderFactory.js  # 692 lines of Graphics-drawn fake sprites  <-- the "slop" source
    ├── gfx/DepthManager.js     # y-sort helper
    ├── gfx/LightingSystem.js   # canvas-texture darkness overlay with radial cut-outs
    ├── entities/Actor.js       # sprite wrapper: shadow, breathing tween, walkTo, nudge
    ├── cutscene/CutscenePlayer.js   # async step runner
    ├── cutscene/prologueScript.js   # Scene 1 script with onStart hook names
    └── scenes/BootScene.js  CabinScene.js (572 lines)  UIScene.js (324 lines)
```

Planned later (from the design plan, not yet written): `entities/DarkElfPlayer.js`, `entities/MonsterBear.js`, `combat/CombatManager.js`, `combat/SkillSystem.js`, `scenes/ForestScene.js`, `vfx/EffectsManager.js`.

### 1.2 Key facts about the current code

* **Canvas:** `SCREEN_WIDTH=1280`, `SCREEN_HEIGHT=720`, `WORLD_ZOOM=2` → the world view is only **640×360** px. Game config uses `pixelArt:true, roundPixels:true`, `Scale.FIT`.
* **Character size is actually fine for chibi sprites:** Jaden ≈ 22×32 px, Seris ≈ 24×34 px, bear 76×64 px (Soul Knight-scale). The problem is the *quality/design* of the art (code-drawn blobs), not the pixel size. Keep this scale (Rev 2).
* **Depth/2.5D:** `DepthManager.prepareUpright(obj)` sets origin `(0.5, 1.0)`; `depth = round(y + offset)`. Constants: `DEPTH = { FLOOR:-1000, FLOOR_DECAL:-900, SHADOW:-800, OVERHEAD_VFX:2000, LIGHT_GLOW:4500, DARKNESS_OVERLAY:5000, LIGHTNING_FLASH:5100 }`.
* **Actor** (`new Actor(scene, x, y, textureKey, {shadowAlpha, shadowScale, depthOffsetY, breathe})`): one `sprite`, one blob `shadow` image (`actor_shadow`), breathing `scaleY` tween, `walkTo()`, `nudge()`, `setTexture(key)`, `setPosition()`. Poses are swapped by changing texture keys (`jaden_sleeping → jaden_sitting → jaden_eating → jaden_standing`; `seris_reading → seris_book_closed → seris_seated_empty → seris_standing → seris_combat → seris_anchor`). **There are no animations at all** — only still images + tweens.
* **LightingSystem** (`new LightingSystem(scene, worldW, worldH)`): a full-world `CanvasTexture` overlay at depth 5000. Every frame it fills rgba(5,7,19,0.86) and punches radial gradient cut-outs. Public API used by scenes: `addLight({x,y,target,offsetX,offsetY,radius,intensity,tint:'r, g, b',tintAlpha,flicker})`, `removeLight(light)`, `flashLightning(strength, 'r, g, b')`, `transitionToDawn(ms)`, `update(time, delta)`. **It is a flat 2D darkness mask — sprites are never actually shaded by light**, which is a big reason it looks flat.
* **CutscenePlayer** runs an array of steps: `{type:'say', speaker, portrait, accent, actor, text, onStart}`, `narrate`, `wait`, tweens, shakes, flashes. `onStart` is a **string key** looked up in a handler table inside `CabinScene` (§5.5 lists all 16).
* **UIScene** is a separate, unzoomed, screen-space scene: dialogue box (Courier New font, rectangles), a 106×106 portrait slot using texture key `portrait_seris` / `portrait_jaden` (currently **Graphics-generated 64×64 placeholders**, not the real portraits), speaker nameplate, "▼ [SPACE / ENTER]" prompt, a step banner.
* **assetManifest.js** entry shape: `{ path: null|'assets/...png', width, height }` and optionally `frameWidth/frameHeight` (then loaded as a spritesheet). `BootScene.preload()` loads entries with a path; `BootScene.create()` calls `PlaceholderFactory.createAll(scene)` for the rest, launches `UIScene`, starts `CabinScene`.
* **Cabin scene layout (world coords at 640×360):** interior footprint x 180–460, y 96–264. Back log wall at y≈100, shuttered window (233,92), weapon rack (392,106), map table (422,132), crates, cot (256,190) with Jaden lying (256,186), stool (376,184) with Seris seated (376,182), campfire + stew pot center, 10 pine trees outside, side walls, front cutaway sill. Lights: fire (r144, warm), Jaden (r48), Seris (r54, cool), window (r64, blue).
* **Colour constants (WRONG vs. portraits — see §3):** `SERIS_SKIN 0x7b748f` (purple-grey), `SERIS_HAIR 0xe8e6f2`, `SERIS_UNIFORM 0x1a233b` (navy), `SERIS_TRIM 0xc5cee0` (silver).

---

## 2. Diagnosis — why it looks like "AI slop" and what we do about it

| Cause | Evidence in code | Fix in this brief |
|---|---|---|
| Art is drawn with code (`Graphics.fillRect` etc.) | `PlaceholderFactory.js`, 692 lines | Replace with real spritesheets; keep factory only as fallback (§9) |
| Characters are generic code-drawn blobs, not designed chibi sprites | 22×32 / 24×34 sprites from `PlaceholderFactory` | Real chibi sprites in the Soul Knight style, designed from the portraits (§3.5, §5.4); keep the 640×360 world |
| Palette mismatch with the real character design | Navy/silver uniform vs. portrait's black coat + gold epaulettes, brown skin | Locked palette from portraits (§3.3) |
| No real light interaction — flat dark overlay | `LightingSystem` canvas mask | Phaser **Light2D** with optional normal maps (§4.4) |
| No animation, only texture swaps + scale tween | `Actor.js` | Spritesheet/Aseprite animation system + state machine (§5) |
| Blob shadows only, no depth cues | `actor_shadow` ellipse | Contact + cast shadows, wall faces, canopy occlusion, parallax, atmosphere (§4.3–4.7) |
| Mixed pixel densities & default fonts | Courier New UI, scaled-up portraits | One pixel grid, bundled pixel font, proper portrait pipeline (§6) |

**Principle:** *real art for what is drawn, code for what moves, glows and reacts.*

---

## 3. Art Direction Bible

### 3.1 Canonical reference = the six dark-elf portraits
These are the quality bar. Everything else (sprites, props, UI) must feel like it belongs next to them.

**Captain Seris Vaelen (the "Dark Elf"):** warm **dark-brown skin**, long **silver-white hair** with a side braid, **red eyes**, long pointed ears (slightly drooped), sharp elegant face. Outfit: **black double-breasted military coat** with **gold braided frogging/piping**, **gold fringed epaulettes**, a **steel-grey pauldron/arm guard** on one shoulder, a **brown leather cross strap** with a small grey crest badge, high gold-trimmed collar. Carries a longsword.

| Portrait file | Look | Use for |
|---|---|---|
| `darkelf_neutral` | calm, looking slightly away | default |
| `darkelf_serious` | stern, brows lowered | warnings, exposition, battle talk |
| `darkelf_smile` | faint dry smirk | humor beats ("Was I.") |
| `darkelf_alarmed` | wide eyes, mouth open | the growl / "Quiet." / "Jaden—!" |
| `darkelf_injured` | scratch + blood on brow, tired scowl | after being thrown through the wall; epilogue |
| `darkelf_tranformation` | **gold hair, halo ring above head, silver winged plate armor, white glowing eyes, gold facial markings, blood from one eye, glowing sword** | *Anchor Release* activation and *Raijin* (typo in filename — see §6.4) |

So her visual power ladder is: **black & gold uniform + cyan lightning → golden hair/armor/halo + gold lightning**. Sprites must support both forms (full alt sheet or recolour + armor overlay — see §5.4).

**Two-tier character art (Rev 2):** *dialogue portraits* are the detailed, semi-realistic pixel portraits above; *in-game sprites* are **chibi** (≈2–2.5 heads tall, head ≈ 45% of height, Soul Knight proportions). The chibi must still be unmistakably the same person: for Seris keep **silver-white hair with a tiny side braid, dark-brown skin, red eye dots, visible pointed ears, black coat with two gold epaulette blocks, steel pauldron, longsword at the hip**. Her power form keeps the same silhouette but turns **gold hair + silver winged armor + halo ring**.
> ⚠ The manga page's Seris (bob haircut with bangs, no epaulettes/braid) is **not canonical** — the portraits are. Use the manga only for the *cabin architecture* (see §3.5).

**Jaden Lancrest:** modern-world teen/young adult in plain "mall" clothes with machine-even stitching (light tunic-like top in the current code, `0xd8cfc0`), dark hair `0x2a2321`. **Faces to be supplied by the owner** (§12). Until then, treat his design as undecided; do not invent a face.

**Subject-09, the Chimera Bear:** hunched, scarred mutant bear; angular armor-like plates; **crimson rim highlights**; pale surgical scars; a pale **man's torso fused into its chest**; **broken fractured dark-red halo** floating above the skull; **4 broken lab chains** hanging from wrists/shoulders. Red = danger language.

### 3.2 Pixel-art style rules (apply to all hand-made / AI-made assets)
1. **One pixel grid.** Every asset is authored at final in-game scale (1 art pixel = 1 world pixel; the camera zoom is an integer). No mixed pixel sizes ("mixels"), no sub-pixel rotation of sprites (except VFX), no non-integer scaling.
2. **Selective coloured outline**, not pure black: dark warm brown/indigo outline on characters, thinner/darker-than-fill on props. No outline on glows/VFX.
3. **Shading ramps of 4–5 tones** per material with **hue-shifting**: shadows slide toward blue/violet, highlights toward warm yellow. Never use `#000000` or `#FFFFFF` except in lightning cores.
4. **No anti-aliasing, no soft gradients, no blur** baked into sprites. (Soft light comes from the lighting system, not the art.) Dithering only sparingly for fog/vignettes.
5. **Baked lighting is subtle & neutral** — a gentle top-left key — because dynamic lights will do the real work. Do not paint strong cast shadows or glow into sprites.
6. **Readable silhouettes** at gameplay size. Seris, Jaden and the Bear must be distinguishable in pure black silhouette.
7. Props use a **3/4 top-down view (~45° camera tilt)**: you see the top surface *and* the front face of objects (like *Octopath Traveler*, *Eastward*, *Hyper Light Drifter*, *Stardew Valley*).
8. **Chibi sprite rules (Rev 2):** head ≈ 45% of body height; body is a simple trapezoid/capsule; **1 px dark outline** (selective, coloured per character); **2–3 tone shading per material** (6–10 colours per character); faces = 2 eye pixels (+ red for Seris), no mouth unless expressing; one **iconic colour accent** per character (Seris = gold epaulettes + silver hair; Jaden = pale tunic + black messy hair; Bear = red rim + halo); strong silhouette first (hair braid, ears, sword, horns/halo).

### 3.3 Locked palette (starting values — eyedrop the portraits to confirm)
Sampled from the supplied portraits; treat as the starting ramps and refine by eyedropper:

| Material | Ramp (dark → light) |
|---|---|
| Seris skin | `#4a2f2a` · `#654239` · `#8f5e4a` · `#976f52` · `#b07d5c` |
| Seris hair (silver) | `#716465` · `#8d8884` · `#ae9f91` · `#ccc5b8` · `#d7d5d2` |
| Coat (black-violet) | `#201b1f` · `#282329` · `#383235` · `#47393d` · `#5a4a4f` |
| Gold trim/epaulettes | `#7a5a1f` · `#a8802a` · `#cc985c`→`#d4a83a` · `#e8c37c` · `#f3e3a0` |
| Steel armor | `#3c3634` · `#6a5c5d` · `#94928f` · `#bbb8af` |
| Seris Anchor-gold hair/aura | `#a86a40` · `#cc985c` · `#dec693` · `#eedda9` · `#f8f3db` |
| Lightning (cyan) | `#1b6a86` · `#2fb8d6` · `#5ceeff` · `#c9faff` · `#ffffff` core |
| Bear hide | `#0e0b10` · `#1b171c` · `#2a2229` · red rim `#d91e36` · halo `#b8142c` |
| Fire | `#7a2a12` · `#e04819` · `#ff8c3b` · `#ffd36a` · `#fff0a8` |
| Night world | deep ink `#050713` · `#0b131c` · `#101d26` · moon `#6f9ceb` · `#9fb4eb` |

Keep **one global palette file** `public/assets/palette.json` (≤ 64 colours + named ramps). All new assets are palette-checked against it (§8, `palette_lock`). Replace the wrong `SERIS_*` constants in `constants.js` with values from this table.

### 3.4 Colour script (mood per beat)
| Beat | Dominant colours | Light behaviour |
|---|---|---|
| Scene 1 cabin | amber/orange firelight vs. deep blue shadow; cool moonbeam from window | fire flickers constantly; faces lit warm from below; slow push-in on emotional lines |
| Scene 2 smash | red flash, brown wood dust, blown-out whites | fire snuffed → near-black → bear halo becomes the only red light |
| Scene 3 forest | silver-blue moonlight, black pines, smoldering orange cabin edge | moon shafts through canopy; mist; cyan sparks crawl on Seris's sword |
| Scene 4 fight | night blue + red telegraphs vs. cyan lightning | every skill briefly lights the forest; Anchor Release adds a persistent warm gold aura |
| Finale | 100% white-gold flash → frozen → soft **golden dawn** | ambient tweens night → dawn; halo shards; ash rising in sunbeams |

---

### 3.5 Reference analysis — what the owner's images show (Revision 2)

The owner supplied 17 images. Mapping (original filenames) and what to take from each. **Study style, proportions, timing and readability only — Soul Knight is a commercial game: do not trace, copy or ship any of its sprites/icons.**

| # | File(s) | What it is | Take-aways for this project |
|---|---|---|---|
| A | five 2048² `.jpg` (`a973cc9c…`, `f7de0337…`, `5f4cbac7…`, `65e2b1bc…`, `a8093629…`) | Seris portraits: smile, serious, neutral, injured, transformation | Canonical character design (same set as the project's PNGs, which additionally has `alarmed`). |
| B | `5fc748a2-….jpg` (manga page, cabin) | Cabin interior studies: **exposed crossing ceiling beams with cobwebs in the corner**, wide horizontal planks with knots/nails, a wall **shelf with a diagonal bracket**, a bed with pillow/blanket, a wooden stool, close-ups of plank texture. Plus Seris reading on the stool and a face close-up (different design — non-canonical). | Build the cabin from: plank-wall tiles with knots + a few variants, a **rafter/beam overhead layer with cobweb decals**, a bracketed wall shelf (props on it), bed/cot with pillow, stool. Use the plank close-ups as texture references. Pose reference for `seated_readIdle`: seated on stool, book open on lap, bed beside her. |
| C | `de62f3ac-….jpg` (manga page, intro) | **Jaden** in a hospital bed with IV drip, dark window → ceiling tiles → blurred grass-level view → pure black. | Jaden's face/hair: **short-to-medium messy black hair, lean, tired young adult**. Also an **opening cinematic idea** (§7.0). |
| D | `Soul-Knight-Prequel-Warrior-class.webp` | Class-select screen: front-facing chibi hero, big head, shield + sword, parchment side-panels with serrated edges, **hexagonal skill badges**, pixel font with dark outline, red ✕ / green ✓ buttons. | Chibi proportions; UI language (hex skill icons, panel frames, chunky pixel font); front-facing 3/4 hero idle. |
| E | `1-112.jpg` | Weapon/icon grid: 7 element columns (grey, blue-lightning, purple, green, orange-fire, cyan-ice, gold) × weapon rows; light 1 px outline, dark background, 3–4 tones. | Style for **skill icons** (Voltaic Lunge, Arc Crescent, Tempest Ward, Raijin, passives) and an **element colour code**: lightning = cyan/blue, Anchor Release = gold, bear = red. 24–32 px icons. |
| F | `static-assets-upload….webp`, `images__51_.jpg` | Soul Knight gameplay: top-down 2.5D, ~16 px tiles, **walls with visible front faces**, gold spike props, torches with light halos, HP/armor/energy bars top-left with numbers on the bars, **bullet-hell projectiles: saturated red glowing circles/squares with a white core**, additive glows and particle trails, white damage numbers. | Readability rules for telegraphs/projectiles (§5.6); HUD bar style (§6.6); torches/fire as small sprites **plus** a coloured light halo; wall front faces; glow on everything dangerous. |
| G | `soul_knight_big_elite_re_sprite….png` | "Before → after" sprite upgrades for bosses/items, incl. an armored boss with a **gold ring/halo behind its head** and cyan glowing core accents on dark armor. | The **halo ring** language for the bear's broken halo and Seris's golden halo; **dark armor + one glowing accent colour** = how to do lightning accents on dark sprites; boss sprite scale ≈ 3–4× player. |
| H | `4HibZC.jpg` | Painterly atmospheric 2D scene: **dark foreground silhouette foliage framing the shot**, glowing white motes/fireflies, bright backlit haze, strong bloom, teal-green palette, clear depth layers. | Forest mood (Scenes 3–4): foreground silhouette leaf cards at the screen edges, drifting glow motes, backlit moon haze, bloom. Recreate with layers + post-FX (§4.6–4.7), **not** by changing the art style. |
| I | `images__50_.jpg`, `au3voaurssfh1.jpg`, `dfvxzhyyym191.png` | Three chibi character sheets (knights, mages, frog hood, horned demons, etc.): head ≈ half the body, simple faces, 1 px outline, 6–10 colours each, iconic accent (scarf, horns, hat), idle poses. | **The target look for in-game sprites** (Seris, Jaden, minor props). Use as complexity budget: if a sprite needs more colours/detail than these, simplify. |
| J | `Living_Room_600.webp` | Two top-down lobby/room layouts: dense props, tiled floors with variation, **cool spotlight cones on a darker room**, back wall with front faces, characters ≈ 1.5 tiles tall. | Cabin composition: props density, floor variation, one strong light cone from the window, vignette-dark edges. |

**Decisions derived from these references (already applied below):**
1. **Two-tier art:** detailed portraits in dialogue, chibi sprites in-world (§3.1).
2. **Keep the 640×360 world** (zoom 2 on 1280×720). Revert the earlier 1920×1080 proposal (§4.0).
3. **Characters face left/right only** (mirror with `flipX`, optional front-facing 3/4 for cutscene poses) — Soul Knight style. This removes the 5-direction sheets from the earlier plan (§5.4).
4. **Weapon = separate sprite** attached to the hand and swung by rotation tweens + a slash-arc VFX sprite, instead of fully drawn per-direction attack frames (§5.6).
5. **UI**: hex skill badges, dark-and-gold panel frames, chunky outlined pixel font, bars with numbers on them (§6.6).
6. **Danger readability**: saturated red, glowing, white-cored projectiles/telegraphs (§5.6).
7. **Forest atmosphere** from reference H (§4.7, §7.3).
8. **Optional opening cinematic** from the hospital manga page (§7.0).

---

## 4. Technical rendering architecture (the 2.5D core)

### 4.0 Resolution & scale — **Revision 2: keep the current world size**
Because in-game characters are **chibi** (Soul Knight scale), the existing **1280×720 canvas, `WORLD_ZOOM = 2` → 640×360 world** is correct. Do **not** raise the resolution. Target sizes inside the 640×360 world: Jaden ≈ 30 px, Seris ≈ 32 px tall (head ~14 px), bear body ≈ 96–112 px wide, **tile/prop grid 16 px**, cabin interior ≈ 280×168 as now. *Optional:* a 1920×1080 canvas with `WORLD_ZOOM = 3` gives the **same 640×360 world** at an integer 3× scale (sharper on 1080p monitors) — only do this if the owner asks; it changes only `SCREEN_*` and `WORLD_ZOOM`, and UI sizes must scale ×1.5.
Keep every position in **named constants/layout tables**, not magic numbers, so later scenes reuse them.

### 4.1 Game config changes (`main.js`)
```js
const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: SCREEN_WIDTH, height: SCREEN_HEIGHT,          // 1280 x 720 (world 640 x 360 at zoom 2)
  backgroundColor: '#04050c',
  pixelArt: true, roundPixels: true, antialias: false,
  render: { powerPreference: 'high-performance' },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BootScene, CabinScene, UIScene /* + ForestScene later */]
};
```
Gate every WebGL-only feature (`postFX`, `Light2D`, normal maps) behind `this.renderer.type === Phaser.WEBGL`; on Canvas fall back to the old overlay path.

### 4.2 Layer / depth model
Use named bands (extend `DEPTH` in `constants.js`); dynamic objects keep `depth = sortY`.

| Band | Depth | Contents |
|---|---|---|
| Backdrop | −1100 | forest floor / sky colour, far parallax fog |
| Ground | −1000 | floor tiles (cabin planks, forest dirt/moss/needles) |
| Ground decals | −900…−850 | rug, **burned circle where Jaden was found**, scorch marks, blood-free grime, moonbeam patches, red attack telegraphs |
| Shadows | −800 | contact + cast shadows (§4.5) |
| **Y-sorted world** | `sortY` (≈0…1200) | actors, props, trees (trunk), wall faces, bear parts |
| Overhead | 2000+ | tree canopies, rafters/roof beams, hanging herbs, smoke (fade when an actor is behind them — §4.3) |
| VFX | 2500+ | lightning, sparks, debris, ash, damage numbers |
| Light glow (additive) | 4500 | fire/halo/lightning additive halos |
| Post/Cinematic | 5000+ | letterbox bars, flash overlay |
| UI | separate scene | dialogue, HUD |

### 4.3 Y-sorting with real footprints + occlusion
* Keep origin bottom-centre for upright sprites, but add a **`sortY`** override per asset so large furniture (cot, table, wall pieces) sorts by its **footprint line**, not by the bottom of the sprite. Extend `DepthManager.prepareUpright(obj, {sortOffset})` and add `DepthManager.setSortY(obj, y)`.
* **Wall faces:** the back wall is drawn as a **vertical face** (~56–64 px tall) standing on its footprint; side walls show a thin inner face; the **front wall is cut away** (low sill only) so the camera sees inside. This is a major part of the "2.5D" feel — don't draw walls as flat rectangles.
* **Occluders:** foreground tall objects (tree canopies, rafters, doorframe tops) are separate **overhead sprites**. Each frame, for each actor behind an occluder (actor.sortY < occluder.sortY and its bounding box overlaps), lerp the occluder alpha to ~0.45; restore otherwise. Provide `OcclusionFader` helper.
* **Objects with height** (tables, crates, the cot) can cast cheap extra depth cues: a 1-px darker ground-contact line + a short cast shadow.

### 4.4 Lighting — replace the canvas mask with Phaser **Light2D**
Goal: sprites are actually *shaded* by fire, moon, lightning and the golden aura.

**Keep the public API of `LightingSystem`** (`addLight`, `removeLight`, `flashLightning`, `transitionToDawn`, `update`) so `CabinScene` and later scenes need minimal edits — but reimplement internals:

```js
// LightingSystem constructor
scene.lights.enable().setAmbientColor(AMBIENT.NIGHT_CABIN);   // e.g. 0x1a2240
this.lightObjs = [];

addLight(cfg) {
  const l = this.scene.lights.addLight(cfg.x, cfg.y, cfg.radius, cfg.color, cfg.intensity);
  // keep cfg.target / offset / flicker handling in update()
}

// every lit game object:
sprite.setPipeline('Light2D');
```
Tasks:
1. `litSprite()/litImage()/litTileSprite()` helper that calls `setPipeline('Light2D')`. Use it for **floor, walls, props, actors, trees**. (Light2D affects textured objects, **not** `Graphics`; verify tileSprite support on the installed version — if not supported, build the floor from `Image`s or a Tilemap layer.)
2. **Normal maps are optional.** Manifest supports `normal: 'path'`; load as `this.load.image(key, [diffuse, normal])` (multi-texture, Phaser ≥ 3.60). With no normal map, Light2D treats the surface as flat and still lights it. Normal maps are generated offline with a tool such as **Laigter** or **SpriteIlluminator** (§8). Prioritise normals for: floor planks, wall logs, rug, cot, crates, trees. Characters can start flat.
3. **Flip/rotation caveat:** a flipped (`flipX`) lit sprite will have mirrored normals → lighting looks wrong on the flipped side. Prefer authored left/right frames for lit characters, or keep flips subtle; test with the fire on both sides.
4. **Light inventory per scene (ambient + lights):**
   * *Cabin:* ambient `0x1a2240`; **fire** warm `0xff8c3b`, radius ~230, intensity 2.2 with noisy flicker (radius ±8%, intensity ±15%, 2 sines + random); **window moon** cool `0x6f9ceb`, radius ~120, intensity 0.9 + a **light-cone/shaft sprite** (additive, soft-edged, with drifting dust motes inside); small dim character rim lights are *not* needed once real lighting exists — remove them.
   * *Forest:* ambient `0x141c36`; one large cold **moon** light high and off-screen, a warm flickering **cabin-edge embers** light, scattered **moon shaft** sprites.
   * *Fight:* every skill spawns a short-lived light (cyan `0x5ceeff` intensity 4, radius 260 → 0 in 220 ms). *Anchor Release* adds a persistent warm-gold light parented to Seris (radius 180, pulsing). Bear halo = persistent red light (`0xd91e36`, radius 120) that **flares during attack windups**.
   * Light2D has a per-frame light cap (default ~10): pool & cull lights, and for extra glow use **additive glow sprites** (depth 4500) which are cheap.
5. **Dawn:** tween ambient colour night → warm gold (`0x1a2240 → 0xf2b873`) and add a low sun light + long warm shadows.
6. **Lightning flash:** `flashLightning(strength, colour)` = ambient colour spike toward white-cyan + a temporary strong directional "sky" light + a camera bloom pulse (§4.6), decaying over ~220–400 ms. Also darken far shadows briefly for punch.
7. Remove the old darkness overlay completely once Light2D works (don't double-darken). Keep it only as the Canvas-renderer fallback.

### 4.5 Shadows (big readability + depth win)
* **Contact shadow:** a small dark, slightly squashed ellipse under each actor/prop (replace the blob texture with a hand-made pixel one; MULTIPLY blend, alpha ≈ 0.5), sized per asset.
* **Cast shadow from the dominant light (fire/moon):** for each actor/prop, a second sprite built from the *same frame*, tinted solid dark, squashed vertically (`scaleY ≈ -0.35…-0.5` with origin at the feet so it lies on the floor), **skewed away from the light** (`setSkew` if available in the installed version; otherwise rotate/shear via a pre-baked shadow frame), alpha proportional to light intensity/distance. Update its frame each time the actor frame changes. Unlit (not Light2D), blend MULTIPLY.
* Trees cast long diagonal moon shadows across the forest floor (static decals are fine).

### 4.6 Post-processing (camera `postFX`, WebGL only, ≥ 3.60)
* **Bloom** on the main camera, low baseline (fire/lightning pop), spiked briefly on skills/Raijin.
* **Vignette** (subtle, tightens on tension: growl, boss phase 2).
* **Colour grading** via `ColorMatrix` per beat (cool desaturated night, warm dawn, hot white flash).
* Optional: slight **chromatic/“glitch” offset** on big hits (a 2–3 frame effect). Never leave on permanently.
Wrap in an `FxController` with `setMood('cabin'|'forest'|'fight'|'dawn')` and `pulse(type, strength)`. Check that pixel-art crispness survives bloom/zoom; if it blurs, lower strength or apply FX only to a lighting/glow camera layer.

### 4.7 Atmosphere & parallax (cheap, high impact)
* **Cabin:** dust motes drifting through the moonbeam; steam from the stew pot and bowl; fire embers floating upward (particles); hanging herbs/lantern sway (tiny tween); soot-stained ceiling beams as an overhead layer; floorboard texture variation; a light "breath" of cold at the door cracks.
* **Forest:** 2–3 **fog layers** (large soft sprites, slow drift, additive/low alpha); falling pine needles; fireflies/pollen (blue-white); moon shafts; **canopy shadow cookies** drifting over the ground; trees split into **trunk (y-sorted)** + **canopy (overhead, swaying via small `skewX` or scale tween and alpha-occluding)**; wind gust bends the canopy and pushes smoke/embers.
* **Foreground framing (from reference H):** 4–8 **dark silhouette leaf/branch cards** (near-black blue, slightly parallaxing at ~1.3×) hugging the screen edges, a bright backlit **moon haze** behind the mid-ground, and **glow motes** (small white-cyan additive dots drifting slowly, a few large soft ones out of focus). Keep the playable centre clear so telegraphs stay readable.
* **Parallax:** background silhouette tree line scrolls at ~0.6× camera, foreground branches/leaf cards at ~1.3×; keep gentle so it reads as depth, not disorientation.
* Use the Phaser ≥ 3.60 particle API: `this.add.particles(x, y, 'key', { ...config })`.

### 4.8 Camera & cinematic language
* **Letterbox bars** (top/bottom 8–10% of screen) tween in for cutscenes, out when Seris becomes playable.
* **Dialogue push-in:** slow zoom 2.0 → 2.08 over a line's duration on emotional lines; return on wide beats. Camera `pan` toward the speaker's face for key lines (the ear-glint beat).
* **Shake presets:** `tick` (growl), `thud` (slam), `blast` (wall explosion), `rumble` (continuous low). **Hit-stop** presets: 60 ms (basic hit), 80 ms (perfect counter), 100 ms (wall explosion), 650 ms freeze (Raijin).
* **Slow-mo:** a `TimeScaleController` that sets `scene.anims.globalTimeScale`, `scene.tweens.timeScale`, `scene.time.timeScale` together; **restore it with a real-time `setTimeout`/`performance.now` timer**, not `scene.time.delayedCall` (which itself gets slowed/stopped).
* **Zoom punch** on Raijin: quick 2.0 → 2.35 → back, synced to the flash.

### 4.9 Performance budget
* 60 fps on an integrated GPU at 1080p canvas, **≤ 400 draw calls**, **≤ 150 MB** texture memory.
* Max ~10 simultaneous dynamic lights; ≤ 300 live particles; pool VFX/damage numbers/afterimages.
* **Texture atlases** for props/VFX; characters as per-character sheets.
* **Portraits must be downscaled before shipping** (§6.1). Six 2048² RGBA textures are ~100 MB of VRAM and will hurt low-end machines.
* Add a debug overlay (toggle `F3`): FPS, draw calls (via `renderer.drawCount` if exposed, else a note), light count, particle count, texture memory estimate.

---

## 5. Animation system

### 5.1 Formats (in order of preference)
1. **Aseprite export** (`.png` + `.json` with *tags*): `this.load.aseprite(key, png, json)` then `this.anims.createFromAseprite(key)` — tags become animations automatically, frame durations/ping-pong/loops come from the file. Best for the owner's workflow.
2. **Spritesheet + manifest-defined animations** (fixed grid; see §9).
3. **Texture atlas** (TexturePacker/Free Texture Packer JSON) for props/VFX.

### 5.2 Naming convention
`<entity>_<state>_<dir>` e.g. `seris_run_s`, `seris_attack1_e`, `seris_seated_readIdle`, `jaden_lying_cough`, `bear_charge_windup`. Facing (Rev 2): `right` only, mirrored for left via `flipX` (Soul Knight style, §5.4); cutscene seated/lying poses are single-view 3/4 front poses.

### 5.3 `AnimController` (new file `src/entities/AnimController.js`)
Responsibilities: a tiny state machine per actor.
* `play(state, {dir, force})` with **priorities** (hurt > skill > attack > run > idle) and **interrupt rules** (e.g. attacks cancellable into dodge only after a `cancel` frame).
* **Frame events** declared in data: `{ hit: 3, sfx: [1,4], vfx: { 2: 'dust' }, cancel: 5 }` → emits `scene.events.emit('anim:hit', {actor, state, frame})`. Combat code listens for `hit` to spawn hitboxes (this makes hitboxes match the art).
* Facing resolution from the movement/aim vector: `flipX = dx < 0` (no multi-direction sheets); weapon rotation follows the aim angle separately.
* `onComplete` promise API for the cutscene player: `await actor.anim.playOnce('seated_ladle')`.
Replace the "swap texture key" logic in `Actor` with this; keep `setTexture` working for fallback placeholders.

### 5.4 Sprite spec — chibi sizes, frames, priority (Revision 2)
**Frame canvas** (uniform per character so state swaps never jitter): **Jaden & Seris 48×48**, **feet pivot at (24, 44)** (manifest `pivot:[0.5, 44/48]`), body ≈ 30–32 px tall inside it (head ≈ 14 px). **Bear body 128×112**, pivot (64, 106). Props on a **16 px grid**, tight bounding box, bottom-centre pivot. Characters are authored **facing right**; face left with `flipX` (turn off Light2D normals on characters so flips never light wrong — chibi sprites use baked shading).
**Facing:** `right` (+ mirrored left) for everything in motion/combat. Cutscene seated/lying poses use a **3/4 front view** (like the Soul Knight class-select hero) and may be authored once and mirrored as needed. No 5/8-direction sheets.

**Tiering** so the owner can produce assets incrementally and the game stays playable (Tier 1 = Scene-1 cutscene; Tier 2 = Scenes 2–3 + movement/basic combo; Tier 3 = full kit/transformation/finale). Frame counts are intentionally low (Soul Knight-style: 2–6 frames per loop, personality comes from timing and juice, §5.7).

#### Jaden (Tier 1 unless stated)
| Clip | Frames | Notes |
|---|---|---|
| `lying_idle` | 3 | breathing, blanket rises/falls |
| `lying_cough` | 3 | body jerk |
| `lying_patPockets` | 4 | loops 2× |
| `struggleSitUp` | 6 | lock-up tremor → grit → finish; blanket slides |
| `sitting_idle` | 3 | slumped |
| `sitting_stareFire` | 3 | looks at fire |
| `sitting_takeBowl` | 3 | hesitation |
| `sitting_eat` | 4 loop | speeds up |
| `sitting_spoonStop` | 2 | freeze + tremor |
| `idle` 3 · `run` 6 · `shove` 3 · `hit_fly` 2 · `slump_unconscious` 2 | — | **Tier 2** |

#### Seris — cutscene (Tier 1)
`seated_readIdle` 3 · `seated_turnPage` 4 · `seated_lookUp` 2 · `seated_bookCloseOnFinger` 4 · `seated_glanceDown` 3 · `seated_pokeFire` 4 · `seated_ladle` 5 · `seated_holdOutBowl` 2 · `seated_setBookDown` 4 · `snapToFeet` 4 (very fast) · `standing_idle` 3 · `drawSwordHalf` 3.

#### Seris — Scenes 2/3 + playable (Tier 2)
`midair_twist` 2 · `catch_land` 3 · `idle` 4 · `idle_swordDrawn` 4 (sparks crawl on blade) · `run` 6 · `hurt` 2 · `stagger` 2 · `downed_kneel` 3 · basic combo `attack1/2/3` = **3–4 body frames each** (anticipation, strike, recover) **+ separate sword sprite + slash-arc VFX** (§5.6).

#### Seris — skills, transformation (Tier 3)
`voltaicLunge` 3 (windup / smear / end) · `arcCrescent` 4 · `tempestWard` flash-step 3 + parry 3 + counter 4 · `anchorRelease_transform` **8** (hair silver → gold, halo ring forms above head, winged silver armor tint-in per the transformation portrait) · **gold variant sheet** of idle/run/attacks (palette-swapped + armor overlay; keep the same frame layout) · `raijin_windup` 4 · `raijin_dash` 2 (mostly VFX) · `raijin_sheathe` 4 · `epilogue_checkPulse` 4.

#### Subject-09 Bear (multi-part rig, kept from design; 3–4× player size like the boss in reference G)
* `bear_body`: `idle_breathe` 3 · `walk` 4 · `swipe` 6 (3 windup, 2 strike, 1 recover) · `charge` windup 3 + run 4 + impact 2 · `slam` rear-up 4 + slam 2 + recover 2 · `haloPulse` hum 3 · `stagger` 2 · `hurt` 2 · `phase2Roar` 4.
* Separate sprites (code-driven): `bear_embedded_man`, `bear_halo` (a **ring** with a missing arc, like the golden ring in reference G but dark-red, additive red glow + red light, flares on windup), `bear_chain` ×4 (3-segment pendulum chains).
* Finale: **vertical split** via two cropped halves drifting apart, then **dark dust**; embedded man crumbles bottom-up into **pale ash** (progressive crop + rising particles).

#### World & props (Tier 1; 16 px grid)
Floor planks (16×16 tileable + 3–4 variants incl. knots/nails), **plank wall face** (modular, knots, dark-brown seams; damaged variants for the smash), **ceiling beams overhead layer with cobweb decals** (ref B), side-wall segments, shuttered window, rug, cot/bed with pillow, stool, crates ×2, weapon rack, map table, **bracketed wall shelf**, campfire base (stones + logs), **campfire flame** 4–6 frames, stew pot on tripod, bowl, spoon/ladle, book (open/closed), poking stick, hanging herbs/lantern, pine trunk + canopy ×3, forest floor tiles + clutter (needles, rocks, ferns), burned-circle decal, cabin wreckage props, debris chips ×4.

#### VFX sprites / procedural split
* **Hand-made sheets:** slash arcs (basic ×3, crescent), lunge smear, hit sparks (4 f), static-orbit sparks, thunderburst ring, golden aura loop, halo ring (cyan → gold), dust puffs (4 f), wood chips, red telegraph arc/circle/lane tiles, ground crack, **bear halo shard** (red diamond/square with white core, ref F).
* **Procedural in code (fine to draw):** jagged **lightning bolts** (midpoint-displaced polyline, white core + cyan/gold additive glow), afterimages, shockwave rings, flashes, damage numbers (bitmap pixel font).

### 5.5 Cutscene animation hooks (all 16 existing `onStart` keys)
Each hook must trigger a **real animation clip + supporting juice**. Hook names are exact and must not change.

| Hook | Clip(s) | Supporting effects |
|---|---|---|
| `firePop` | — | 5–8 embers burst, fire light +30% for 120 ms, small flame jump |
| `turnPage` | `seris_seated_turnPage` | tiny paper flick sound cue, soft light flicker on the page |
| `jadenCough` | `jaden_lying_cough` | body jerk (1–2 px), blanket shift |
| `jadenPatPockets` | `jaden_lying_patPockets` | loops twice, then slower/lost |
| `jadenStruggleSitUp` | `jaden_struggleSitUp` | tremor on lock-up, grit squint, blanket slides off, sprite hands over to `sitting_idle` |
| `stareAtFire` | `jaden_sitting_stareFire` | fire reflection flicker on face; slow camera push-in; ambient sound drops |
| `closeBookOnFinger` | `seris_seated_bookCloseOnFinger` | finger stays between pages |
| `earFirelightGlint` | `seris_seated_lookUp` | rim-light pulse + 3-frame glint sprite on the ear tip; camera pans to Seris's face; Jaden's head turns |
| `pokeFireWithStick` | `seris_seated_pokeFire` | embers spray; eyes stay on Jaden (head doesn't track fire) |
| `ladleAndHoldOutStew` | `seris_seated_ladle` → `seris_seated_holdOutBowl` | steam from pot and bowl (particles), ladle drip |
| `jadenTakeAndEatStew` | `jaden_sitting_takeBowl` → `jaden_sitting_eat` | hesitation, then faster bites; steam on his face |
| `glanceUniform` | `seris_seated_glanceDown` | dry-humor beat; slight head tilt |
| `setBookOnFloor` | `seris_seated_setBookDown` | posture shifts forward; ambient dips ~10%, grade cools slightly |
| `spoonStops` | `jaden_sitting_spoonStop` | animation **freezes on a frame** with 1–2 px tremor; fire sound ducks |
| `growlAndSnapToFeet` | `seris_snapToFeet` | fire **flattens** (flame lean + light radius to 60% + embers blown sideways), vignette tightens, micro camera shake, her hand lands on the sword hilt, shadow snaps with her |
| `wallExplodeCliffhanger` | — | wall crack lines grow → hit-stop 100 ms → white flash → handoff to Scene 2 sequence (§7.2) |

### 5.6 Combat animation spec (Tier 3; numbers come from Appendix A, don't change them)
For every attack define **anticipation → strike (hit frame) → follow-through → recovery**, with:
* a **hit frame** event (hitbox spawns exactly there),
* **hit-stop** (60 ms normal, 80 ms perfect counter),
* **VFX spawn frames** (slash arc sprite synced to hit frame, additive),
* **camera**: tiny shake on hit; bigger on finisher/counter,
* **lights**: lightning skills cast the cyan light described in §4.4,
* **Seris sprite tint**: brief white flash on hit frame, afterimage trail during Lunge (spawn a fading tinted copy every 25 ms for 160 ms).
**Soul Knight-style readability (ref F, G):** (1) the sword is its **own sprite** parented to Seris's hand — anticipation = pull back + rotate away 15–25° over 1–2 frames, strike = fast rotation sweep (60–90 ms) through the arc, recover = ease back; the **slash-arc VFX sprite** spawns on the hit frame, additive, white core + cyan edge (gold in Anchor Release); (2) body gets a small **lunge** (2–4 px forward) and squash/stretch; (3) enemies **flash white for 1–2 frames** on hit and show white damage numbers; (4) projectiles/hazards are **saturated, glowing, with a white core and a 1-px darker rim**, and always brighter than anything else on screen; (5) screen shake is small and frequent, large only on finishers/counters; (6) every skill leaves a short **glow trail** (additive afterimages).
Telegraphs for the bear (red arc 150°, lane 240×52, shock circle r=115, ring of shards) are **ground decals drawn procedurally** with a pulsing fill and a sharp edge, fading in over the windup duration, always readable against the dark ground.

### 5.7 Procedural "juice" library (`src/vfx/Juice.js`) — use even when frames are sparse
`squashStretch(obj, {x,y,ms})`, `anticipationPull(obj, dx)`, `recoil(obj, dx)`, `flashWhite(sprite, ms)` (tintFill), `afterimage(sprite, {count, ms, tint})`, `shake(camera, preset)`, `hitStop(ms)`, `zoomPunch(camera, amt)`, `dustPuff(x,y)`, `debrisBurst(x,y,n)`, `emberBurst(x,y)`, `popText(x,y,str,{color})`. Every function pooled and cleaned up (no leaks).

### 5.8 Inspiration handling (the owner will provide references)
When the owner uploads animation inspiration (GIFs, videos, screenshots, game names), analyse each one and write a short **`ANIMATION_REFERENCE_NOTES.md`** answering, per reference: **frame count, frame timing (ms per frame), anticipation/impact ratio, easing, camera behaviour, VFX layering, hit-stop/screen-shake usage, silhouette/readability tricks**. Translate those numbers into the clips/juice presets above. **Study timing and principles only — do not copy any copyrighted sprites.**

Reference slots (pre-filled from the owner's images; owner can edit):
| # | Aspect | Reference | What to take from it |
|---|---|---|---|
| R1 | Sword combo feel | Soul Knight Warrior (image D, gameplay F) | separate rotating weapon sprite, slash arcs, tiny lunges, white hit-flash, frequent small shakes |
| R2 | Lightning VFX look | element icon column "lightning" (E); glowing projectiles (F) | cyan/blue core-and-glow, white centre, additive trails |
| R3 | Dash / gap-closer | gameplay F | afterimage ghosts + smear; short i-frame flash |
| R4 | Boss telegraphs & attacks | bullet-hell frame (F), boss with halo (G) | saturated red, glowing shapes, ring/halo language, ground arcs |
| R5 | Transformation (cyan → gold) | portrait 5 + boss "upgrade" pairs (G) | recolour + armor overlay + halo ring appear; keep silhouette |
| R6 | Cutscene acting / camera | manga pages (B, C) | slow push-ins, close-up cut to Seris's face on key lines, hard black-out transitions |
| R7 | Overall 2.5D look | Soul Knight gameplay (F), lobby (J), atmospheric scene (H) | wall front faces, light halos, vignette, foreground silhouettes, motes, bloom |

If the owner later adds GIFs/videos, extend the table with frame counts and timings.

---

## 6. Portraits & dialogue UI upgrade

### 6.1 Technical problems with the current portrait files
* They are **2048×2048 RGBA, anti-aliased painted pixel-art-style** (not a true low-res pixel grid), ≈ 4–5 MB each. Displaying them with Phaser's global `pixelArt:true` (NEAREST filtering) at ~200 px will look **harsh/aliased**, and six of them in VRAM is wasteful.
* **Pipeline:** keep originals outside `public/` (`source/portraits/`). Generate runtime copies: **512×512** (LANCZOS) in `public/assets/portraits/<char>/<char>_<expr>.png`. After loading, set `this.textures.get(key).setFilter(Phaser.Textures.FilterMode.LINEAR)` for portrait textures only.
* *Optional alternative look:* downscale to **256×256 with LANCZOS, then display at an integer multiple with NEAREST** for a chunkier pixel look. Add a debug key to toggle between the two so the owner can choose.
Provide `tools/prep_portraits.py` (Pillow) to do this for every PNG in `source/portraits/**`, also **auto-crop transparent margins consistently** (same bounding box for all expressions of one character so the face doesn't jump when expressions change).

### 6.2 Portrait system
* Manifest keys: `portrait_<char>_<expr>` (e.g. `portrait_seris_smile`). Characters: `seris`, `jaden`.
* The script helper `say(meta, text, onStart)` gets an optional 4th argument `expr` (default `'neutral'`): `say(ELF_META, "...", null, 'smile')`. `UIScene.showLine` swaps the texture with a short (80–120 ms) crossfade and a 2 px nudge.
* If a given expression is missing, fall back to that character's `neutral`; if missing too, fall back to the old placeholder.
* Behaviour polish: portrait slides in from the side on speaker change; the non-speaking portrait dims; subtle idle "breathing" (±1 px scale); a short **blip sound per character** during the typewriter effect (hook only if audio exists).

### 6.3 Expression mapping — Seris (suggested; adjust if the owner objects)
| Beat | Expression |
|---|---|
| "Oh. You're awake." / "Your what?" / "You didn't have anything on you." / "A cabin." | `neutral` |
| "It's not mine, if that helps…" / "(beat) Was I." / "Don't sound so shocked." / "Two years on field rations…" / "Is that a city?" | `smile` |
| "You were face-down in a creek." / "Do you have a name?" / "Where are you from, then?" / "Eat." | `neutral` |
| "...What?" / "That's not a place." / "Your clothes are strange…" | `serious` |
| "Jaden. When I found you…" / the burned-circle exposition | `serious` |
| "Quiet." (after the growl) | `alarmed` |
| Scene 3: "Stay behind me. Can you stand?" / "Escaped from a black-site lab…" | `serious` |
| "Jaden—!" | `alarmed` |
| "Idiot. Don't you dare die twice in one night." | `injured` |
| Anchor Release trigger, Raijin banner/lines | `tranformation` |
| Epilogue: "Still breathing. Barely." / "Come on, Jaden Lancrest…" | `injured` (soft), final line may use `neutral` |

### 6.4 File-name typo
`darkelf_tranformation.png` is misspelled. Either keep it and reference it exactly everywhere, or rename to `darkelf_transformation.png` **and** update every reference in one commit. Do not half-rename.

### 6.5 Jaden's portraits (to be created — reference now available)
The owner's only Jaden art is **one manga panel** (image C): black messy hair, lean face, tired eyes, hospital gown. That is enough for *identity*, not for an expression set. Produce Jaden portraits **in the same pixel-portrait style as the Seris set** (same canvas, framing, outline weight and palette depth), using the Seris portraits as the **style reference** and the manga panel as the **identity reference**. Needed (same bounding box for all): `neutral`, `hoarse` (pained/tired), `confused`, `shocked`, `relieved` (awkward half-smile at the stew), `determined` (the "MOVE!" shove), `faint` (blackout). Outfit in the story = plain light "mall" clothes with very even stitching (not the hospital gown). If only a few are available, map the rest to the closest and say which are missing. Prompt template: §8.3.

### 6.6 Dialogue box & HUD style
* Replace Courier New with a **bundled pixel font** (self-hosted `.woff2`/BitmapFont; e.g. a free OFL pixel font such as *Pixelify Sans*, *m5x7*, or *Silkscreen*). Load it before `UIScene` renders (use `document.fonts.load` or Phaser BitmapText). Include its licence file in the repo.
* Dialogue frame as a **9-slice** pixel-art panel (dark violet-black with a thin gold border echoing Seris's uniform, small corner ornaments) instead of plain rectangles. Nameplate tab uses the speaker's accent colour. Portrait frame = cut-out with a soft bevel.
* Typewriter reveal with per-punctuation pauses; `SPACE/ENTER/E/Click` first completes the line, second advances. Keep the "▼" prompt but as a pixel-art bobbing arrow sprite.
* Combat HUD (Step 4+), Soul Knight-style: **bars top-left with the numbers printed on the bars** (HP red; Anchor gauge in dark-grey→gold at 100; Raijin gauge cyan→gold once unlocked); **hexagonal skill badges** (Q/E/Space/R) with radial cooldown masks and the key letter in the corner, element-coloured rims (lightning cyan, Anchor gold); boss HP bar across the top with the "UNDYING HALO" state in red. Icons come from a single atlas (24–32 px, 1 px light outline on dark, see ref E). Panel frames: dark violet-black with a thin **gold** border and small corner ornaments (echoing Seris's coat) — borrow the *structure* of the serrated parchment panels, not the look.
* All UI is crisp at integer scales; no blurry text.

---

## 7. Scene-by-scene visual spec

### 7.0 Optional cold-open cinematic (from the manga intro page, image C) — **needs owner confirmation**
The owner supplied a four-panel intro: **(1)** Jaden lying in a dim hospital room with an IV drip and a dark window → **(2)** low-angle view of ceiling tiles (fish-eye vignette) → **(3)** blurred ceiling seen through dark grass blades closing in from the edges → **(4)** solid black. It reads as "waking up/transmigrating" and leads naturally into the cabin. **Ask the owner** whether to include it, because the script says Jaden was *going home* when he died. If yes, implement `IntroScene` *before* `CabinScene`: show each panel as a full-screen still (cropped from the page; keep the black panel borders as a flash-cut effect), **hard cuts or 300 ms fades**, a slow Ken Burns push (1.00→1.06) on each, a heartbeat/monitor sound hook, grass-blade silhouettes sliding in from the edges on panel 3 (parallax foreground cards, §4.7), then a 600 ms black hold, then fade into the cabin's first frame (lying on the cot, eyes opening). Letterbox off. Skippable with SPACE. If the owner declines, do nothing.

### 7.1 Scene 1 — Cabin interior (build this first)
* **Reference B details to include:** crossing **ceiling beams** (overhead layer, semi-transparent when actors are behind) with **cobwebs in an upper corner**, wide **horizontal plank walls with knots and nail heads**, a **bracketed wall shelf**, a bed/cot with pillow, a wooden stool; plank texture varies tile to tile. Reference J: dense but tidy props, one strong cool **light cone** from the window against a darker room, vignette-dark corners.
* **Composition:** camera shows the interior from a high 3/4 angle; **back wall face** with logs, soot at the top, the **shuttered window** letting in a blue moonbeam that falls across floor/rug; hanging herbs and a lantern (unlit); weapon rack and map table against the back wall; cot left (Jaden), stool right (Seris), campfire/hearth stones with a **stew pot on a tripod** in the middle; crates, a bedroll, a bucket, a few books; floor = varied planks with nail heads, wear paths, a worn rug.
* **Lighting:** the **campfire is the main character of the scene** — real-time warm light that wraps around both actors' faces and furniture, long flickering shadows on the back wall, cooler moonlight from the window. A small amount of volumetric haze (additive shaft + dust motes) in the beam.
* **Staging/acting:** Jaden's lying pose and Seris's seated reading pose must be readable and attractive (these are on screen the longest). Use the animation hooks in §5.5. Camera slowly pushes in on the key lines; letterbox bars on.
* **Exterior glimpses:** through the front cutaway the audience sees dark pines and mist; the roof is not drawn (cutaway), but **rafters/beams** appear as a semi-transparent overhead layer.

### 7.2 Scene 2 — The wall smash (timed sequence)
1. Fire flattens; chains scrape (outside, off-screen) — vignette tightens, ambient dips.
2. Back/north wall **cracks** (crack decals grow over 0.6 s), dust trickles.
3. **Hit-stop 100 ms** → white flash (2 frames) → wall explodes: swap wall segments to broken variants, spawn **wood debris** (chips ×4 sprite types, 30–50 pieces, gravity + spin, y-sorted), a **dust cloud**, and a **ash/ember burst**; camera `blast` shake + zoom punch.
4. Bear crashes through: halo is the dominant red light; chains whip; the **fire is snuffed** (flame sprite fades to smoke, fire light → 0, ember particles die, embers glow a few more frames).
5. Seris and Jaden are **thrown** out: both ragdoll with a short motion-blur/afterimage trail, camera follows the arc, cut to Scene 3's forest on impact.

### 7.3 Scene 3 — Moonlit clearing
Follow reference H for mood: **dark foreground silhouette foliage at the screen edges**, backlit moon haze, drifting glow motes, bloom. Ground with moss/needle variation, scattered roots and stones, **the burned circle decal is not here** (it was where Jaden was found) but can appear as a small flashback prop if desired. Ruined cabin edge smoldering (orange light + smoke + embers), shattered timber props, tall pines (trunk + canopy layers), silver moon shafts, low fog layer. Seris's **midair twist-catch-land** uses `midair_twist` + `catch_land`; the bear crash through the wreckage uses debris + dust; Jaden's shove/hit/fly uses `shove` → hit-stop → `hit_fly` → slump against a pine; blackout = vignette closes + saturation drains + muffled audio; lightning sparks begin crawling on the grass as Seris draws.

### 7.4 Scene 4 — Boss arena
Circular arena ringed by pines (visual boundary + Lab-Breaker Charge stagger point). Ground is readable: darker moss + lighter dirt rings; **telegraphs** must pop (bright red, sharp edge, pulsing). Every Seris skill lights the forest; the bear's halo and the golden Anchor aura are the two persistent coloured lights. Phase 2 ("Halo Overdrive"): halo burns brighter, subtle red grade and vignette, more embers around the bear.

### 7.5 Finale — Raijin
Timeline: 0.35 s golden convergence (world dims, runes/rings gather, camera zoom in slightly) → **instant** 360 px blink-slash (white-gold, full-screen bloom pulse, entire forest lit) → **0.65 s freeze-frame** (everything stops except falling halo shards and floating ash) → halo shatters (shards fly out with red light) → bear splits vertically, crumbles to dark dust; embedded man dissolves to pale ash that drifts upward → ambient tweens night → **golden dawn** with sun shafts and long warm shadows → epilogue dialogue beside Jaden (portrait `injured`) → **"END OF PROLOGUE — VERUNDRA CHRONICLES"** card.

---

## 8. Asset production pipeline (for the owner, plus tools you should build)

### 8.1 Honest note
General image generators **cannot reliably produce consistent, grid-aligned sprite sheets**. The reliable approach is: *generate/obtain key art → clean it into a locked pixel grid with scripts → animate with frame-by-frame editing or video-derived frames → validate with automated checks.* The coding AI should build the tooling; the owner supplies or approves the art.

### 8.2 Recommended workflows (pick one per asset class)
* **A. Pixel artist / Aseprite** (best quality): artist draws to the specs in §5.4 using the palette in §3.3; exports Aseprite `.png + .json` with tags.
* **B. AI-assisted frames:** (1) generate a character **turnaround + key poses** using the portraits as the reference image; (2) generate each animation as a **short video** on a flat chroma-key background (e.g. magenta) with a fixed camera; (3) extract frames, remove background, **downscale with NEAREST to the target grid**, **palette-lock** to `palette.json`, clean up stray pixels, pack into a sheet. Expect manual cleanup passes in Aseprite.
* **C. Dedicated pixel-art AI tools** (e.g. PixelLab-type services) for isometric/top-down characters and animations, then the same palette-lock + validation steps.

### 8.3 Style-lock prompt templates for image/video generators (Rev 2: chibi)
**Seris chibi sprite (in-game):**
```text
Pixel art chibi game sprite, Soul Knight style, 3/4 top-down RPG view, character about 32 pixels tall on a 48x48 canvas,
head about 45% of body height, 1px dark outline, 2-3 tone shading, 8-10 colours total, no anti-aliasing, no gradients, no blur,
flat solid magenta (#FF00FF) background, no text, no shadow.
Subject: dark elf military captain. Dark-brown skin, long silver-white hair with a small side braid, red dot eyes,
visible pointed ears, black military coat with two gold epaulette blocks and a gold trim line, steel pauldron, longsword at the hip.
MATCH THE ATTACHED PORTRAIT for hair, skin, eye colour and outfit colours.
Pose: [IDLE / RUN FRAME n of 6 / ...], facing right.
```
**Jaden portrait (dialogue):**
```text
Pixel-art character portrait, bust, same style, framing, outline weight and level of detail as the attached Seris portraits (style reference).
Identity reference: attached manga panel of Jaden — young adult, lean face, short-to-medium messy black hair, tired dark eyes.
Outfit: plain light off-white modern casual top with very even machine stitching. Transparent/white background, no text.
Expression: [neutral / hoarse and in pain / confused / shocked / awkward relieved half-smile / determined / eyes closing, fainting].
Output 2048x2048, same bust crop for every expression.
```
Always attach the references, reuse the same seed/reference for a whole sheet, and generate **all frames of a clip in one pass** (video or contact sheet) to keep consistency. Because chibi sprites are small, **hand-cleaning in Aseprite is realistic** (a 48×48 frame is a few minutes of pixel fixing).

### 8.4 Tools the coding AI should create (`/tools`, Python 3 + Pillow/NumPy, or Node)
1. `prep_portraits.py` — resize/crop portraits (§6.1).
2. `frames_to_sheet.py` — folder of frames → trimmed, **pivot-aligned** spritesheet + JSON (feet pivot fixed at the manifest's pivot to prevent jitter).
3. `palette_lock.py` — snap every pixel to the nearest colour of `palette.json` (CIEDE or simple Lab distance), report colours used.
4. `chroma_key.py` — remove a flat-colour background cleanly (no halos; erode 1 px edge, alpha threshold 128 to avoid semi-transparent pixels).
5. `make_normal.md` — instructions for generating normal maps with Laigter/SpriteIlluminator, naming `<key>_n.png`.
6. `validate_assets.mjs` — reads `assetManifest.js` and checks: file exists, dimensions = frameWidth × frameHeight × grid, no semi-transparent pixels (alpha ∈ {0,255}), palette compliance %, pivot consistency, frame counts match the animation definitions. Prints a table; non-zero exit on failure.

### 8.5 Asset acceptance checklist (reject if any fail)
☐ No mixels / blur / anti-aliased edges ☐ Colours inside the palette ☐ Pivot identical across frames (no foot sliding) ☐ Outline consistent ☐ Readable silhouette at 100% zoom ☐ Matches the portrait's face/outfit ☐ Frame counts & sizes match §5.4 ☐ Looks right with the fire on **left and right** side (lighting/normals) ☐ Transparent background is truly transparent.

---

## 9. Manifest & loader — concrete schema

Replace the single-flavour entries with typed ones (keep old `{path:null,width,height}` entries working).

```js
// src/config/assetManifest.js
export const ASSET_MANIFEST = {
  // static image (optionally with a normal map)
  wooden_cot: {
    type: 'image',
    path: 'assets/props/wooden_cot.png',
    normal: 'assets/props/wooden_cot_n.png',     // optional
    pivot: [0.5, 1.0], sortOffset: -4,            // optional footprint fix
    width: 46, height: 26                         // fallback placeholder size
  },

  // character spritesheet with animations
  seris: {
    type: 'sheet',
    path: 'assets/characters/seris/seris.png',
    frameWidth: 48, frameHeight: 48,
    pivot: [0.5, 44 / 48],
    anims: {
      seated_readIdle: { start: 0,  end: 3,  frameRate: 4,  repeat: -1 },
      seated_turnPage: { start: 4,  end: 9,  frameRate: 10, repeat: 0 },
      attack1_e:       { start: 40, end: 45, frameRate: 18, repeat: 0, events: { hit: 3, cancel: 5 } }
    }
  },

  // aseprite export
  jaden: { type: 'aseprite', path: 'assets/characters/jaden/jaden.png', json: 'assets/characters/jaden/jaden.json' },

  // portraits (hi-res originals are NOT shipped; 512px copies are)
  portrait_seris_neutral: { type: 'image', path: 'assets/portraits/dark_elf/darkelf_neutral.png', filter: 'linear' },

  // old placeholder style still valid -> falls back to PlaceholderFactory
  stew_pot: { path: null, width: 16, height: 16 }
};
```

```js
// BootScene.preload (sketch)
for (const [key, e] of Object.entries(ASSET_MANIFEST)) {
  if (!e.path) continue;
  const t = e.type || (e.frameWidth ? 'sheet' : 'image');
  if (t === 'aseprite')      this.load.aseprite(key, e.path, e.json);
  else if (t === 'sheet')    this.load.spritesheet(key, e.normal ? [e.path, e.normal] : e.path, { frameWidth: e.frameWidth, frameHeight: e.frameHeight });
  else                       this.load.image(key, e.normal ? [e.path, e.normal] : e.path);
}
this.load.on('loaderror', f => console.warn('[assets] missing', f.key, f.src));   // never crash

// BootScene.create
PlaceholderFactory.createAll(this);           // only creates keys that failed/are null
AnimRegistry.build(this, ASSET_MANIFEST);     // anims.create / createFromAseprite
FxController/Fonts ready -> launch UIScene, start CabinScene
```
`AnimRegistry` skips entries whose texture failed to load, and warns once per missing clip; `AnimController.play()` on a missing clip falls back to a static frame instead of throwing.

---

## 10. Phased implementation plan (stop & report after each phase)

> Each phase ends with: ✅ build runs · ✅ checklist below passes · a **short report** (what changed, how to test, assets still needed).

**Phase 0 — Foundation & decisions**
* Confirm Phaser version; add `AnimController` skeleton, `AnimRegistry`, typed manifest + tolerant loader (§9); constants (resolution stays 1280×720 / world 640×360, §4.0); fix `SERIS_*` colours (§3.3); add debug overlay (F3); add `tools/` folder scaffold + `palette.json`.
* *Done when:* game still plays Scene 1 exactly as before, no crashes with all assets missing.

**Phase 1 — Real portraits + dialogue UI**
* Run `prep_portraits.py`; wire `portrait_seris_<expr>` and `expr` argument in `say()`; crossfade; bundled pixel font; 9-slice dialogue frame; Jaden portraits if supplied (else placeholders with a clear "MISSING" fallback to `neutral`).
* *Done when:* every Seris line shows the right real portrait expression, crisp and not aliased; no 2048 textures in VRAM.

**Phase 2 — 2.5D rendering core**
* `LightingSystem` → Light2D (§4.4) keeping its API; ambient presets; fire flicker; remove old overlay (keep canvas fallback); `FxController` (bloom/vignette/grade, WebGL only); shadows (§4.5); `DepthManager` `sortY` + `OcclusionFader`.
* Works even with placeholder art (flat normals).
* *Done when:* moving a test light visibly shades sprites; both sides of an actor react to the fire; shadows point away from the fire; FPS ≥ 60 on the target machine.

**Phase 3 — Asset integration, Scene 1 pass A (world)**
* Swap in real floor/wall/prop/campfire sheets as supplied; wall as vertical face; overhead rafters; moonbeam shaft + dust motes; steam; embers; hanging props sway.
* *Done when:* the cabin reads as a real place at a glance; screenshot compare with §7.1.

**Phase 3b — Optional intro cinematic (only if the owner confirms, §7.0)**
* `IntroScene` with the four manga panels, Ken Burns, grass-blade foreground, hand-off to the cabin.

**Phase 4 — Scene 1 pass B (character animation)**
* Jaden & Seris Tier-1 clips wired to all 16 hooks (§5.5), idle breathing replaced by real idles, cast shadows follow frames, camera push-ins + letterbox.
* *Done when:* playing Scene 1 start-to-end shows real animation on every hook, no texture-swap pops, no foot/pivot jitter.

**Phase 5 — Scene 2 (bear rig + wall smash)** *(corresponds to game Step 2)*
* Bear body clips + code-driven halo, chains (pendulum), embedded man; wall-break sequence per §7.2 with debris/dust/flash/hit-stop; throw sequence.

**Phase 6 — Scene 3 forest + Scene 4 playable art** *(game Steps 3–4)*
* Forest layers (fog, canopy occlusion, parallax, moon shafts), Seris movement/basic combo sheets driven by `AnimController` frame events, combat HUD art, damage numbers.

**Phase 7 — Skill VFX & Anchor Release** *(game Step 5)*
* Skill clips/VFX/lights, static-spark orbit, thunderburst, transformation sequence (cyan → gold, halo ring, armor overlay), gold light aura, `darkelf_tranformation` portrait usage.

**Phase 8 — Boss telegraphs & Raijin finale + polish** *(game Steps 6–7)*
* Telegraph decals, halo light flares, phase-2 grading, Raijin timeline (§7.5), split/dust/ash, dawn transition, End card; global polish pass (audio hooks, timing tune from reference notes, performance pass).

**Optional in every phase:** keep a `?debug` URL flag that lets the owner jump to any scene/phase and cycle expressions/animations in a test viewer scene (`AnimViewerScene`): pick character → state → direction → play/pause/step-frame, toggles for lights/normals/shadows. This is very valuable for judging art quickly.

---

## 11. Definition of done (whole overhaul)
☐ No gameplay-visible art is drawn by code except the allowed procedural VFX in §5.4 · ☐ All six Seris portraits used appropriately and crisp · ☐ Lights actually shade sprites (normals where supplied) · ☐ Real animation on every Scene-1 hook · ☐ Walls/trees/rafters give convincing 2.5D depth with occlusion fade · ☐ Shadows (contact + cast) on all actors · ☐ Bloom/vignette/grade moods per scene · ☐ Letterbox + camera language in cutscenes · ☐ Game boots and plays with any asset missing (warns only) · ☐ ≥ 60 fps on integrated GPU · ☐ `validate_assets` passes · ☐ README updated with the asset workflow and the per-phase status.

---

## 12. Inputs — received and still needed

**Received (Rev 2):** Seris portraits (5 + the project's `alarmed`), cabin manga page, Jaden hospital/intro manga page, Soul Knight class screen, element icon grid, two gameplay screenshots, boss/upgrade sprite sheet, atmospheric forest reference, three chibi sprite sheets, lobby layout reference. They are in the `references/` folder next to this file (file names start with the letters used in §3.5: `A1…A5`, `B`, `C`, `D`, `E`, `F1/F2`, `G`, `H`, `I1…I3`, `J`). **Open and study every one of them before you write code.**

**Still needed:**
1. **Jaden's portrait set** (§6.5) — only one manga panel exists so far.
2. **Chibi sprite sheets** for Jaden/Seris/Bear (Tier 1 first) or a decision on how they will be produced (§8.2). Until they exist the game keeps the old placeholders.
3. **Confirm the opening cinematic** (§7.0): include it or not?
4. **Which Phaser version is installed** (`npm ls phaser`) and the target PC specs if different from "integrated GPU, 8 GB RAM".
5. **Portrait look** (smooth 512 vs. chunky 256, §6.1).
6. **Audio**: any SFX/music? (Hooks stay no-ops until provided.)
7. Optional: GIFs/videos of animations they like, to refine §5.8 timings.

---

## Appendix A — Fixed game design (do NOT change; for animation timing context only)

**Seris (playable, Scene 4):** HP 500; move 145 px/s (174 in Anchor Release, up to 203 with max Stormbrand). Basic combo J/Left-click: 3 hits — 28 dmg/52 px, 32/54, 48/62 (finisher adds +1 Static + lightning flash); recoveries 0.26 s / 0.26 s / 0.36 s. **Passives:** *Stormbrand Edge* (Static stacks ≤5, +4% move speed each; at 5 stacks next hit = Thunderburst 90 dmg, 180 px light flash 0.22 s) and *Anchor Release* (gauge 0–100; at 100 → golden form ≥20 s: +35% dmg, −30% cooldowns, +20% speed, unlocks Raijin gauge). **Actives:** Q *Voltaic Lunge* (140 px dash in 0.16 s, 0.18 s i-frames, CD 4 s), E *Arc Crescent* (140° slash 72 px + 220 px wave at 340 px/s, CD 6 s), SPACE *Tempest Ward* (60 px flash-step, 0.45 s barrier, **Perfect Counter** 160 dmg sky-bolt, 80 ms hit-stop, bear stagger 1 s, CD 7.5 s). **Ultimate** R *Raijin*: 99,999 true damage; 0.35 s convergence → 360 px blink-slash → 0.65 s freeze-frame → bear splits to dust, man to ash → dawn.
**Bear (Subject-09):** HP 1,500, *Undying Halo* floor at 1 HP until Raijin. Phase 1 speed 68 px/s; Phase 2 (<50% HP) speed 85 px/s, windups −20%. Attacks: **Savage Rending Swipe** (150° arc, 82 px, windup 0.55/0.44 s, 45 dmg); **Lab-Breaker Charge** (lane 240×52, windup 0.75/0.60 s, 310 px/s, 65 dmg, stagger 1.1 s on pine/ counter); **Tremor Chain Slam** (r115, windup 0.85/0.68 s, 75 dmg + four 145 px chain lines 35 dmg); **Broken Halo Malice Pulse** (P2, 6 shards at 190 px/s 40 dmg + 70 px burst 45 dmg, windup 0.90 s).

## Appendix B — The script's visual beats that need art (Scene 1 summary)
Cabin at night; fire pops; Jaden on a cot under a rough blanket; Seris seated with a book; Jaden coughs, pats pockets, struggles to sit up, stares at the fire; Seris closes the book on her finger; Jaden notices her pointed ears glinting in the firelight; Seris pokes the fire, ladles stew into a wooden bowl and holds it out; Jaden eats, relaxing for a moment; Seris glances at her uniform; she sets her book on the floor; a low growl, the fire flattens, she is on her feet with a hand on her sword; **the wall explodes**. Scene 3 adds a midair catch, Jaden shoving her out of the way, being hit into a pine, and Seris stepping in front of him with sparking lightning on her sword. Epilogue: dawn, she checks his pulse under the pine, ruined cabin and drifting ash behind them.

---

## Appendix C — (not needed) The master directive at the top of this file replaces the old "paste this first" prompt.
