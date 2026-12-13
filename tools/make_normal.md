# Generating Normal Maps (`<key>_n.png`)

1. Open the diffuse PNG (`public/assets/props/<key>.png` or `public/assets/tiles/<key>.png`) in **Laigter** (free/open-source) or **SpriteIlluminator**.
2. Keep **Pixelated / Nearest** normal sampling enabled so bevels match the 1 px art grid.
3. Export the normal map beside the diffuse PNG using the `_n.png` suffix (e.g. `wooden_cot_n.png`).
4. Add `normal: 'assets/props/wooden_cot_n.png'` to the entry in `src/config/assetManifest.js`.
5. **Priority targets**: `cabin_floor_tile`, `cabin_wall_back`, `cabin_rug`, `wooden_cot`, `wood_crate`, `pine_tree`.
6. **Do NOT add normal maps to flipped chibi character sprites** (`seris`, `jaden`), because `flipX` mirrors normals and inverts Light2D shading.

