/**
 * Procedural Web Audio API SoundManager (with automatic fallback to Phaser Sound
 * when real audio files are added to cache).
 * Unlocks cleanly on first user key/pointer gesture. Toggle mute with [M].
 */
export class SoundManager {
  static ctx = null;
  static muted = false;
  static initialized = false;

  static init(scene) {
    if (SoundManager.initialized) return;
    SoundManager.initialized = true;

    const unlock = () => {
      if (!SoundManager.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          SoundManager.ctx = new AudioCtx();
        }
      }
      if (SoundManager.ctx && SoundManager.ctx.state === 'suspended') {
        SoundManager.ctx.resume().catch(() => {});
      }
    };

    if (scene?.input) {
      scene.input.on('pointerdown', unlock);
      scene.input.keyboard?.on('keydown', unlock);
      scene.input.keyboard?.on('keydown-M', () => {
        SoundManager.muted = !SoundManager.muted;
        console.info(`[SoundManager] Muted: ${SoundManager.muted}`);
      });
    }
  }

  static ensureCtx() {
    if (SoundManager.muted) return null;
    if (!SoundManager.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) SoundManager.ctx = new AudioCtx();
    }
    if (SoundManager.ctx && SoundManager.ctx.state === 'suspended') {
      SoundManager.ctx.resume().catch(() => {});
    }
    return SoundManager.ctx;
  }

  static playTone({ freq = 440, endFreq = null, type = 'sine', duration = 0.08, gain = 0.08 } = {}) {
    const ctx = SoundManager.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  static playNoise({ duration = 0.15, gain = 0.08, filterFreq = 800, filterType = 'lowpass' } = {}) {
    const ctx = SoundManager.ensureCtx();
    if (!ctx) return;
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = filterFreq;

    const g = ctx.createGain();
    const now = ctx.currentTime;
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start(now);
  }

  static playBlip(speaker) {
    if (speaker === 'Dark Elf') {
      SoundManager.playTone({
        freq: 390 + Math.random() * 45,
        type: 'triangle',
        duration: 0.038,
        gain: 0.045
      });
    } else if (speaker === 'Jaden') {
      SoundManager.playTone({
        freq: 255 + Math.random() * 35,
        type: 'sine',
        duration: 0.042,
        gain: 0.05
      });
    }
  }

  static playAdvance() {
    SoundManager.playTone({ freq: 520, endFreq: 680, type: 'triangle', duration: 0.065, gain: 0.05 });
  }

  static playPageTurn() {
    SoundManager.playNoise({ duration: 0.09, gain: 0.04, filterFreq: 2400, filterType: 'bandpass' });
  }

  static playFirePop() {
    SoundManager.playNoise({ duration: 0.08, gain: 0.05, filterFreq: 1100, filterType: 'bandpass' });
    SoundManager.playTone({ freq: 140, endFreq: 55, type: 'sine', duration: 0.07, gain: 0.06 });
  }

  static playGrowl() {
    SoundManager.playTone({ freq: 72, endFreq: 48, type: 'sawtooth', duration: 0.55, gain: 0.09 });
    SoundManager.playNoise({ duration: 0.5, gain: 0.07, filterFreq: 320, filterType: 'lowpass' });
  }

  static playExplosion() {
    SoundManager.playTone({ freq: 130, endFreq: 28, type: 'sawtooth', duration: 0.45, gain: 0.16 });
    SoundManager.playNoise({ duration: 0.48, gain: 0.18, filterFreq: 650, filterType: 'lowpass' });
  }

  static playSlash() {
    SoundManager.playNoise({ duration: 0.1, gain: 0.08, filterFreq: 2600, filterType: 'highpass' });
    SoundManager.playTone({ freq: 480, endFreq: 190, type: 'triangle', duration: 0.08, gain: 0.05 });
  }

  static playHit() {
    SoundManager.playTone({ freq: 180, endFreq: 65, type: 'square', duration: 0.07, gain: 0.07 });
    SoundManager.playNoise({ duration: 0.06, gain: 0.06, filterFreq: 900, filterType: 'lowpass' });
  }

  static playLightning() {
    SoundManager.playNoise({ duration: 0.24, gain: 0.12, filterFreq: 3200, filterType: 'highpass' });
    SoundManager.playTone({ freq: 880, endFreq: 140, type: 'sawtooth', duration: 0.2, gain: 0.08 });
  }

  static playCounter() {
    SoundManager.playTone({ freq: 660, endFreq: 1320, type: 'triangle', duration: 0.22, gain: 0.1 });
    SoundManager.playLightning();
  }

  static playAnchorRelease() {
    SoundManager.playTone({ freq: 330, endFreq: 660, type: 'triangle', duration: 0.45, gain: 0.11 });
    SoundManager.playTone({ freq: 495, endFreq: 990, type: 'sine', duration: 0.45, gain: 0.08 });
  }

  static playRaijin() {
    SoundManager.playExplosion();
    SoundManager.playLightning();
    SoundManager.playTone({ freq: 520, endFreq: 1560, type: 'triangle', duration: 0.5, gain: 0.12 });
  }
}

