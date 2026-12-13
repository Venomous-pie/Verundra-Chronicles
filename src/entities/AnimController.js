/**
 * Actor Animation State Machine.
 * Handles clip priority (hurt > skill > attack > run > idle), interrupt/cancel rules,
 * frame events (hit, sfx, vfx, cancel), facing via flipX, and graceful static fallbacks.
 */
const PRIORITY = {
  hurt: 50,
  stagger: 50,
  skill: 40,
  attack: 30,
  run: 20,
  walk: 20,
  idle: 10
};

export class AnimController {
  constructor(scene, sprite, entityKey, manifestEntry = null) {
    this.scene = scene;
    this.sprite = sprite;
    this.entityKey = entityKey;
    this.manifestEntry = manifestEntry;
    this.currentState = null;
    this.currentPriority = 0;
    this.canCancel = true;
    this.emittedEventsForPlay = new Set();

    this.sprite.on('animationupdate', this.handleAnimUpdate, this);
    this.sprite.on('animationcomplete', this.handleAnimComplete, this);
  }

  getPriority(state) {
    if (!state) return 0;
    const lower = state.toLowerCase();
    if (lower.includes('hurt') || lower.includes('stagger') || lower.includes('hit')) return PRIORITY.hurt;
    if (lower.includes('lunge') || lower.includes('crescent') || lower.includes('ward') || lower.includes('raijin') || lower.includes('transform')) return PRIORITY.skill;
    if (lower.includes('attack')) return PRIORITY.attack;
    if (lower.includes('run') || lower.includes('walk')) return PRIORITY.run;
    return PRIORITY.idle;
  }

  resolveClipKey(state) {
    const prefixed = `${this.entityKey}_${state}`;
    if (this.scene.anims.exists(prefixed)) return prefixed;
    if (this.scene.anims.exists(state)) return state;
    return null;
  }

  setFacingFromVector(dx) {
    if (dx < -0.01) this.sprite.setFlipX(true);
    else if (dx > 0.01) this.sprite.setFlipX(false);
  }

  play(state, { dir = null, force = false, fallbackTexture = null } = {}) {
    if (dir !== null) {
      this.setFacingFromVector(dir);
    }

    const nextPriority = this.getPriority(state);
    if (!force && this.currentState === state && this.sprite.anims.isPlaying) {
      return true;
    }
    if (!force && !this.canCancel && nextPriority < this.currentPriority && this.sprite.anims.isPlaying) {
      return false;
    }

    const clipKey = this.resolveClipKey(state);
    this.currentState = state;
    this.currentPriority = nextPriority;
    this.emittedEventsForPlay.clear();

    const clipCfg = this.manifestEntry?.anims?.[state];
    this.canCancel = !(clipCfg?.events && typeof clipCfg.events.cancel === 'number');

    if (clipKey) {
      this.sprite.play(clipKey, true);
      if (this.manifestEntry?.pivot) {
        this.sprite.setOrigin(this.manifestEntry.pivot[0], this.manifestEntry.pivot[1]);
      }
      return true;
    }

    // Graceful fallback when sprite sheet / clip is not yet supplied
    if (fallbackTexture && this.scene.textures.exists(fallbackTexture)) {
      this.sprite.anims.stop();
      this.sprite.setTexture(fallbackTexture);
      this.sprite.setOrigin(0.5, 1.0);
    }
    return false;
  }

  playOnce(state, options = {}) {
    return new Promise((resolve) => {
      const played = this.play(state, { ...options, force: true });
      if (!played) {
        resolve();
        return;
      }
      const clipKey = this.resolveClipKey(state);
      const onDone = (anim) => {
        if (!clipKey || anim.key === clipKey) {
          this.sprite.off('animationcomplete', onDone);
          resolve();
        }
      };
      this.sprite.on('animationcomplete', onDone);
    });
  }

  freezeOnFrame(frameIndex = 0) {
    if (this.sprite.anims.isPlaying) {
      this.sprite.anims.pause();
    }
    if (this.sprite.anims.currentAnim && this.sprite.anims.currentAnim.frames[frameIndex]) {
      this.sprite.anims.setCurrentFrame(this.sprite.anims.currentAnim.frames[frameIndex]);
    }
  }

  handleAnimUpdate(anim, frame) {
    const clipCfg = this.manifestEntry?.anims?.[this.currentState];
    if (!clipCfg || !clipCfg.events) return;

    const localIdx = frame.index - 1;
    const events = clipCfg.events;

    if (typeof events.cancel === 'number' && localIdx >= events.cancel) {
      this.canCancel = true;
    }

    if (typeof events.hit === 'number' && localIdx === events.hit && !this.emittedEventsForPlay.has(`hit:${localIdx}`)) {
      this.emittedEventsForPlay.add(`hit:${localIdx}`);
      this.scene.events.emit('anim:hit', { actor: this.sprite, state: this.currentState, frame: localIdx });
    }

    if (Array.isArray(events.sfx) && events.sfx.includes(localIdx) && !this.emittedEventsForPlay.has(`sfx:${localIdx}`)) {
      this.emittedEventsForPlay.add(`sfx:${localIdx}`);
      this.scene.events.emit('anim:sfx', { actor: this.sprite, state: this.currentState, frame: localIdx });
    }

    if (events.vfx && events.vfx[localIdx] && !this.emittedEventsForPlay.has(`vfx:${localIdx}`)) {
      this.emittedEventsForPlay.add(`vfx:${localIdx}`);
      this.scene.events.emit('anim:vfx', {
        actor: this.sprite,
        state: this.currentState,
        frame: localIdx,
        vfx: events.vfx[localIdx]
      });
    }
  }

  handleAnimComplete() {
    this.canCancel = true;
    this.currentPriority = 0;
  }

  destroy() {
    if (this.sprite) {
      this.sprite.off('animationupdate', this.handleAnimUpdate, this);
      this.sprite.off('animationcomplete', this.handleAnimComplete, this);
    }
  }
}

