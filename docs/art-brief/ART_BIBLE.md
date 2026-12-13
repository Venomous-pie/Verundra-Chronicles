# Verundra Chronicles: Art Direction Bible

## 1. Visual Pillars
- **Two-Tier Character Art**: Detailed semi-realistic pixel portraits for dialogue; **chibi** sprites (Soul Knight proportions: 2 to 2.5 heads tall, head ~45% of body height, 1 px selective coloured outline, 2 to 3 tone shading, 6 to 10 colours per character) in the 640x360 world.
- **One Pixel Grid**: 1 art pixel = 1 world pixel at integer `WORLD_ZOOM = 2` (1280x720 canvas). No mixels, no baked anti-aliasing, no soft gradients inside sprites.
- **Real Lighting, Not Flat Darkness**: Phaser `Light2D` shades floors, walls, props, and actors. Normal maps are supported on world geometry/props (`<key>_n.png`), while flipped chibi characters use baked top-left neutral shading (`Light2D` without normals so `flipX` never inverts lighting).
- **Readability First**: Distinct black silhouettes; saturated glowing white-cored danger telegraphs/projectiles (red for Bear, cyan for Seris lightning, gold for Anchor Release / Raijin).

## 2. Canonical Character Designs
### Captain Seris Vaelen (Dark Elf)
- **Canonical Reference**: `A1`..`A5` + `public/assets/portraits/dark_elf/*.png` (NOT the manga page `B`).
- **Features**: Warm dark-brown skin, long silver-white hair with a side braid, red eyes, long pointed slightly drooped ears.
- **Outfit**: Black-violet double-breasted military coat with gold braided frogging/piping, gold fringed epaulettes, steel-grey pauldron on shoulder, brown leather cross strap with grey crest badge, longsword at hip.
- **Anchor Release Form**: Gold hair, glowing white eyes, gold facial markings, silver winged plate armor, floating halo ring, glowing gold sword.
- **Chibi Frame Spec**: 48x48 px, feet pivot `(24, 44)` (`[0.5, 44/48]`), facing right (mirrored via `flipX`).

### Jaden Lancrest
- **Reference**: Manga panel `C_jaden_intro_manga.jpg` (identity only: lean young adult, short-to-medium messy black hair, tired dark eyes).
- **Outfit**: Plain light off-white modern casual clothes with even machine stitching.
- **Chibi Frame Spec**: 48x48 px, feet pivot `(24, 44)`.

### Subject-09 (Chimera Bear)
- **Features**: Hunched scarred mutant bear, angular armor-like plates, crimson rim highlights, pale surgical scars, pale man's torso fused into sternum, fractured dark-red floating halo, 4 broken lab chains (pendulum physics).
- **Chibi Frame Spec**: 128x112 px body, pivot `(64, 106)` (3x to 4x player scale).

## 3. Locked Palette (`public/assets/palette.json`)
The master palette is stored in `public/assets/palette.json` (<= 64 colours) and enforced by `tools/palette_lock.py` and `tools/validate_assets.mjs`:
- **Seris Skin**: `#4a2f2a`, `#654239`, `#8f5e4a`, `#976f52`, `#b07d5c`
- **Seris Hair (Silver)**: `#716465`, `#8d8884`, `#ae9f91`, `#ccc5b8`, `#d7d5d2`
- **Coat (Black-Violet)**: `#201b1f`, `#282329`, `#383235`, `#47393d`, `#5a4a4f`
- **Gold Trim / Epaulettes**: `#7a5a1f`, `#a8802a`, `#cc985c`, `#d4a83a`, `#e8c37c`, `#f3e3a0`
- **Steel Armor**: `#3c3634`, `#6a5c5d`, `#94928f`, `#bbb8af`
- **Anchor Gold**: `#a86a40`, `#cc985c`, `#dec693`, `#eedda9`, `#f8f3db`
- **Lightning Cyan**: `#1b6a86`, `#2fb8d6`, `#5ceeff`, `#c9faff`, `#ffffff`
- **Bear Hide & Halo**: `#0e0b10`, `#1b171c`, `#2a2229`, `#d91e36`, `#b8142c`
- **Fire**: `#7a2a12`, `#e04819`, `#ff8c3b`, `#ffd36a`, `#fff0a8`
- **Night World**: `#050713`, `#0b131c`, `#101d26`, `#6f9ceb`, `#9fb4eb`
- **Jaden**: `#d8cfc0`, `#2a2321`, `#e2cba8`

## 4. Colour Script by Beat
1. **Scene 1 (Cabin)**: Warm amber/orange firelight vs deep blue night shadow; cool moonbeam from back-left window; subtle push-in on emotional beats.
2. **Scene 2 (Wall Smash)**: Red flash, brown wood dust, blown-out white flash; fire snuffed; bear halo becomes the sole red light.
3. **Scene 3 (Forest)**: Silver-blue moonlight, near-black pines, smoldering orange cabin edge, drifting cyan sparks.
4. **Scene 4 (Boss Fight)**: Night blue + bright red telegraphs vs cyan lightning; Anchor Release adds persistent warm gold aura.
5. **Finale (Raijin)**: White-gold flash -> 650 ms freeze-frame -> soft golden dawn (`0x1a2240` -> `0xf2b873`).

