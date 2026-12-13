# Assumptions & Repo Observations

1. **Installed Phaser Version**: `phaser@3.90.0` ("Tsugumi") is installed in `node_modules/phaser` (matching `^3.85.0` in `package.json`). Verified in `node_modules/phaser/types/phaser.d.ts` that `Light2D`, `postFX` (`addBloom`, `addVignette`, `ColorMatrix`), `anims.createFromAseprite`, `add.particles`, `setSkew`, and `NineSlice` are all available.
2. **Portrait Filename Typo (`darkelf_tranformation.png`)**: Kept the exact filename `darkelf_tranformation.png` in `public/assets/portraits/dark_elf/` and `source/portraits/dark_elf/` and referenced it consistently as `portrait_seris_transformation` in `assetManifest.js` (pointing to `assets/portraits/dark_elf/darkelf_tranformation.png`). This avoids half-renaming and preserves compatibility.
3. **Python / Pillow Availability**: Python is not installed on this Windows environment (`py` launcher reports no installed Python). Therefore:
   - All Python tools (`tools/prep_portraits.py`, `tools/frames_to_sheet.py`, `tools/palette_lock.py`, `tools/chroma_key.py`) are authored cleanly for Python 3 + Pillow/NumPy so the owner can run them later.
   - The actual 2048x2048 to 512x512 (and 256x256) portrait downscaling + consistent auto-cropping for Seris's 6 portraits was executed using .NET `System.Drawing` in PowerShell so Phase 1 is immediately active with zero 2048x2048 textures in VRAM.
4. **Bundled Pixel Font**: Because the build runs offline without external font downloads, a crisp self-hosted pixel bitmap font (`pixel_font.png` + `pixel_font.xml`) is generated into `public/assets/fonts/` and loaded via Phaser `bitmapFont` in `BootScene`, with a clean monospace fallback if missing.
5. **World Resolution & Scale**: Kept `SCREEN_WIDTH = 1280`, `SCREEN_HEIGHT = 720`, `WORLD_ZOOM = 2` (640x360 world) per Brief §4.0.
6. **Optional Opening Cinematic (`IntroScene`, §7.0)**: Not implemented yet because it requires owner confirmation ("include the optional opening cinematic? yes/no").
7. **Character & Prop Sprites**: No external chibi sprite sheets or prop PNGs exist in `public/assets/sprites/` yet. All character and prop slots remain wired to `PlaceholderFactory` fallbacks until the owner drops real PNGs/Aseprite sheets into the documented paths in `docs/art-brief/ASSET_SLOTS.md`.
8. **Audio Hooks**: No audio files exist in `src/audio/` or `public/assets/audio/`. Typewriter blip, page flick, and SFX hooks are wired as safe no-op stubs ready for audio assets.

