/**
 * Builds Phaser animations from ASSET_MANIFEST entries (both 'sheet' and 'aseprite').
 * Skips entries whose textures failed to load and warns once per missing clip.
 */
export class AnimRegistry {
  static warnedMissing = new Set();

  static build(scene, manifest) {
    Object.entries(manifest).forEach(([key, entry]) => {
      if (!entry || !entry.path) return;
      if (!scene.textures.exists(key)) return;

      const type = entry.type || (entry.frameWidth ? 'sheet' : 'image');

      if (type === 'aseprite') {
        try {
          scene.anims.createFromAseprite(key);
        } catch (err) {
          AnimRegistry.warnOnce(key, `Failed to build Aseprite anims for "${key}": ${err.message}`);
        }
        return;
      }

      if (type === 'sheet' && entry.anims) {
        Object.entries(entry.anims).forEach(([clipName, cfg]) => {
          const fullKey = `${key}_${clipName}`;
          if (scene.anims.exists(fullKey)) return;

          const texture = scene.textures.get(key);
          const totalFrames = texture ? texture.frameTotal - 1 : 0;
          if (totalFrames <= 0 || cfg.end >= totalFrames) {
            AnimRegistry.warnOnce(
              fullKey,
              `Skipping clip "${fullKey}" (frames ${cfg.start}..${cfg.end} exceed texture frames ${totalFrames}).`
            );
            return;
          }

          scene.anims.create({
            key: fullKey,
            frames: scene.anims.generateFrameNumbers(key, {
              start: cfg.start,
              end: cfg.end
            }),
            frameRate: cfg.frameRate ?? 8,
            repeat: cfg.repeat ?? 0,
            yoyo: cfg.yoyo ?? false
          });
        });
      }
    });
  }

  static warnOnce(key, msg) {
    if (AnimRegistry.warnedMissing.has(key)) return;
    AnimRegistry.warnedMissing.add(key);
    console.warn(`[AnimRegistry] ${msg}`);
  }
}

