/**
 * Sequential Cutscene Runner.
 * Drives story scenes without granting player movement control.
 * Supports:
 *   - { type: 'wait', duration }
 *   - { type: 'action', name }
 *   - { type: 'narrate', text, onStart }
 *   - { type: 'say', speaker, portrait, accent, actor, text, onStart }
 */
export class CutscenePlayer {
  constructor(scene, uiScene, handlers = {}) {
    this.scene = scene;
    this.uiScene = uiScene;
    this.handlers = handlers;
    this.aborted = false;

    scene.events.once('shutdown', () => {
      this.aborted = true;
    });
  }

  async play(script) {
    this.aborted = false;

    for (let i = 0; i < script.length; i += 1) {
      if (this.aborted) return;
      const step = script[i];

      if (step.type === 'wait') {
        await this.wait(step.duration);
      } else if (step.type === 'action') {
        const fn = this.handlers[step.name];
        if (fn) {
          await fn(step);
        }
      } else if (step.type === 'narrate' || step.type === 'say') {
        if (step.onStart && this.handlers[step.onStart]) {
          // Trigger stage choreography concurrently as the line appears
          this.handlers[step.onStart](step);
        } else if (step.type === 'say' && step.actor && this.handlers.onActorSpeak) {
          this.handlers.onActorSpeak(step.actor, step);
        }

        await this.uiScene.showDialogueLine(step);
      }
    }

    if (!this.aborted) {
      this.uiScene.hideDialogue();
    }
  }

  wait(ms) {
    return new Promise((resolve) => {
      this.scene.time.delayedCall(ms, resolve);
    });
  }
}
