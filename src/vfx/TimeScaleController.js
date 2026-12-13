/**
 * Coordinates Phaser anims, tweens, and time scale together for hit-stop and slow-mo.
 * Restores normal time using a real-time setTimeout so slowed scene.time never delays recovery.
 */
export class TimeScaleController {
  constructor(scene) {
    this.scene = scene;
    this.restoreTimer = null;
    scene.events.once('shutdown', () => this.reset());
  }

  setScale(scale) {
    if (!this.scene || !this.scene.sys || !this.scene.sys.isActive()) return;
    this.scene.anims.globalTimeScale = scale;
    this.scene.tweens.timeScale = scale;
    this.scene.time.timeScale = scale;
  }

  hitStop(ms = 60) {
    if (this.restoreTimer) {
      clearTimeout(this.restoreTimer);
      this.restoreTimer = null;
    }
    this.setScale(0.02);
    this.restoreTimer = setTimeout(() => {
      this.restoreTimer = null;
      this.setScale(1);
    }, ms);
  }

  slowMo(scale = 0.25, durationMs = 350) {
    if (this.restoreTimer) {
      clearTimeout(this.restoreTimer);
      this.restoreTimer = null;
    }
    this.setScale(scale);
    this.restoreTimer = setTimeout(() => {
      this.restoreTimer = null;
      this.setScale(1);
    }, durationMs);
  }

  reset() {
    if (this.restoreTimer) {
      clearTimeout(this.restoreTimer);
      this.restoreTimer = null;
    }
    if (this.scene && this.scene.anims) {
      this.scene.anims.globalTimeScale = 1;
      this.scene.tweens.timeScale = 1;
      this.scene.time.timeScale = 1;
    }
  }
}

