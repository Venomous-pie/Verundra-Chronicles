import Phaser from 'phaser';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from '../config/constants.js';

/**
 * Parallel Screen-Space UI Scene (1280x720, zoom 1).
 * Renders crisp dialogue & stage direction cards during cutscenes (Scenes 1–3)
 * and will host the Combat HUD during the boss fight (Scene 4).
 */
export class UIScene extends Phaser.Scene {
  constructor() {
    super('UIScene');
    this.isReady = false;
  }

  create() {
    this.activeResolve = null;
    this.isTyping = false;
    this.fullLineText = '';
    this.revealedCount = 0;
    this.typeTimer = null;

    this.buildTopChapterTag();
    this.buildDialogueBox();
    this.buildStepBanner();
    this.buildFadeCurtain();
    this.bindAdvanceInputs();

    this.isReady = true;
    this.events.emit('ui-ready');
  }

  buildTopChapterTag() {
    this.chapterTag = this.add
      .text(28, 22, 'PROLOGUE  •  SCENE 1: A SMALL CABIN AT NIGHT', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '15px',
        color: '#8e9cc2',
        letterSpacing: 1
      })
      .setAlpha(0.85);
  }

  buildDialogueBox() {
    const boxW = 1040;
    const boxH = 158;
    const boxX = (SCREEN_WIDTH - boxW) / 2;
    const boxY = SCREEN_HEIGHT - boxH - 18;

    this.boxMetrics = { boxX, boxY, boxW, boxH };
    this.dialogueContainer = this.add.container(0, 0).setVisible(false);

    // Outer drop shadow & dark glass panel
    const shadow = this.add
      .rectangle(boxX + boxW / 2 + 4, boxY + boxH / 2 + 5, boxW, boxH, 0x000000, 0.65)
      .setOrigin(0.5);

    this.boxBg = this.add
      .rectangle(boxX + boxW / 2, boxY + boxH / 2, boxW, boxH, 0x0b0f1d, 0.94)
      .setOrigin(0.5)
      .setStrokeStyle(2, 0x47557a, 1);

    const innerBorder = this.add
      .rectangle(boxX + boxW / 2, boxY + boxH / 2, boxW - 10, boxH - 10, 0x000000, 0)
      .setOrigin(0.5)
      .setStrokeStyle(1, 0x242e47, 1);

    // Speaker nameplate tab
    this.nameplateBg = this.add
      .rectangle(boxX + 124, boxY - 2, 220, 32, 0x151c33, 1)
      .setOrigin(0.5)
      .setStrokeStyle(2, 0x5c6f9e, 1);

    this.speakerText = this.add
      .text(boxX + 124, boxY - 2, '', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#e2cba8'
      })
      .setOrigin(0.5);

    // Portrait frame
    const portraitCenterX = boxX + 86;
    const portraitCenterY = boxY + boxH / 2 + 3;

    this.portraitFrame = this.add
      .rectangle(portraitCenterX, portraitCenterY, 114, 114, 0x070a14, 1)
      .setStrokeStyle(2, 0x3b4769, 1);

    this.portraitImage = this.add
      .image(portraitCenterX, portraitCenterY, 'portrait_seris')
      .setDisplaySize(106, 106);

    // Dialogue / stage-direction body text
    this.dialogueText = this.add.text(boxX + 168, boxY + 28, '', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '20px',
      color: '#eef1fa',
      lineSpacing: 8,
      wordWrap: { width: boxW - 204 }
    });

    // Advance key prompt at bottom-right of box
    this.promptText = this.add
      .text(boxX + boxW - 24, boxY + boxH - 20, '▼  [SPACE / ENTER]', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#9fb4eb'
      })
      .setOrigin(1, 0.5);

    this.tweens.add({
      targets: this.promptText,
      alpha: 0.35,
      duration: 620,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.dialogueContainer.add([
      shadow,
      this.boxBg,
      innerBorder,
      this.portraitFrame,
      this.portraitImage,
      this.nameplateBg,
      this.speakerText,
      this.dialogueText,
      this.promptText
    ]);
  }

  buildStepBanner() {
    this.stepBanner = this.add.container(SCREEN_WIDTH / 2, SCREEN_HEIGHT - 86).setVisible(false);

    const bg = this.add
      .rectangle(0, 0, 740, 74, 0x0b1020, 0.95)
      .setStrokeStyle(2, 0xffd24c, 0.9);

    const title = this.add
      .text(0, -13, 'STEP 1 COMPLETE — SCENE 1 CABIN CUTSCENE', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '19px',
        fontStyle: 'bold',
        color: '#ffd24c'
      })
      .setOrigin(0.5);

    const hint = this.add
      .text(0, 15, 'Press [R] to replay Scene 1  •  Ready for Step 2 (The Wall Explodes / Monster Bear)', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '14px',
        color: '#cbd5f0'
      })
      .setOrigin(0.5);

    this.stepBanner.add([bg, title, hint]);
  }

  buildFadeCurtain() {
    this.fadeCurtain = this.add
      .rectangle(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 0x03040a, 1)
      .setOrigin(0, 0)
      .setDepth(1000)
      .setAlpha(0);
  }

  fadeFromBlack(duration = 1100) {
    this.tweens.killTweensOf(this.fadeCurtain);
    this.fadeCurtain.setAlpha(1);
    this.tweens.add({
      targets: this.fadeCurtain,
      alpha: 0,
      duration,
      ease: 'Quad.easeOut'
    });
  }

  flashScreen(color = 0xffffff, alpha = 0.7, duration = 260) {
    const flash = this.add
      .rectangle(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, color, alpha)
      .setOrigin(0, 0)
      .setDepth(999);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration,
      ease: 'Quad.easeOut',
      onComplete: () => flash.destroy()
    });
  }

  bindAdvanceInputs() {
    const onAdvance = () => this.handleAdvanceInput();

    this.input.keyboard.on('keydown-SPACE', onAdvance);
    this.input.keyboard.on('keydown-ENTER', onAdvance);
    this.input.keyboard.on('keydown-E', onAdvance);
    this.input.on('pointerdown', onAdvance);
  }

  showDialogueLine(entry) {
    const { type, speaker, portrait, accent = '#e2cba8', text } = entry;
    const isNarration = type === 'narrate' || !speaker;
    const { boxX, boxY, boxW } = this.boxMetrics;

    this.stepBanner.setVisible(false);
    this.dialogueContainer.setVisible(true);

    if (isNarration) {
      this.nameplateBg.setVisible(false);
      this.speakerText.setVisible(false);
      this.portraitFrame.setVisible(false);
      this.portraitImage.setVisible(false);

      this.dialogueText.setPosition(boxX + 44, boxY + 34);
      this.dialogueText.setWordWrapWidth(boxW - 88);
      this.dialogueText.setFontStyle('italic');
      this.dialogueText.setColor('#b9c4de');
    } else {
      this.nameplateBg.setVisible(true);
      this.speakerText.setVisible(true);
      this.speakerText.setText(speaker);
      this.speakerText.setColor(accent);
      this.nameplateBg.setStrokeStyle(
        2,
        Phaser.Display.Color.HexStringToColor(accent).color,
        1
      );

      if (portrait && this.textures.exists(portrait)) {
        this.portraitFrame.setVisible(true);
        this.portraitImage.setTexture(portrait).setVisible(true);
      } else {
        this.portraitFrame.setVisible(false);
        this.portraitImage.setVisible(false);
      }

      this.dialogueText.setPosition(boxX + 168, boxY + 28);
      this.dialogueText.setWordWrapWidth(boxW - 204);
      this.dialogueText.setFontStyle('normal');
      this.dialogueText.setColor('#eef1fa');
    }

    this.dialogueText.setText('');
    this.fullLineText = text;
    this.revealedCount = 0;
    this.isTyping = true;
    this.promptText.setVisible(false);

    if (this.typeTimer) {
      this.typeTimer.remove(false);
    }

    this.typeTimer = this.time.addEvent({
      delay: 19,
      repeat: Math.max(0, text.length - 1),
      callback: () => {
        this.revealedCount += 1;
        this.dialogueText.setText(this.fullLineText.slice(0, this.revealedCount));
        if (this.revealedCount >= this.fullLineText.length) {
          this.finishTypingCurrentLine();
        }
      }
    });

    return new Promise((resolve) => {
      this.activeResolve = resolve;
    });
  }

  finishTypingCurrentLine() {
    if (this.typeTimer) {
      this.typeTimer.remove(false);
      this.typeTimer = null;
    }
    this.isTyping = false;
    this.dialogueText.setText(this.fullLineText);
    this.promptText.setVisible(true);
  }

  handleAdvanceInput() {
    if (!this.activeResolve) return;

    // First press finishes typewriter reveal; next press advances to the next line
    if (this.isTyping) {
      this.finishTypingCurrentLine();
      return;
    }

    const resolve = this.activeResolve;
    this.activeResolve = null;
    resolve();
  }

  hideDialogue() {
    if (this.typeTimer) {
      this.typeTimer.remove(false);
      this.typeTimer = null;
    }
    this.isTyping = false;
    this.activeResolve = null;
    this.dialogueContainer.setVisible(false);
  }

  showStep1Complete(onReplay) {
    this.hideDialogue();
    this.stepBanner.setVisible(true);
    this.stepBanner.setAlpha(0);
    this.tweens.add({
      targets: this.stepBanner,
      alpha: 1,
      duration: 400,
      ease: 'Quad.easeOut'
    });

    this.input.keyboard.once('keydown-R', () => {
      this.stepBanner.setVisible(false);
      if (onReplay) onReplay();
    });
  }
}
