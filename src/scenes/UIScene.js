import Phaser from 'phaser';
import { SoundManager } from '../audio/SoundManager.js';
import { ASSET_MANIFEST } from '../config/assetManifest.js';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from '../config/constants.js';
import { DebugOverlay } from '../debug/DebugOverlay.js';

/**
 * Parallel Screen-Space UI Scene (1280x720, zoom 1).
 * Renders 9-slice pixel-art dialogue UI, expression-mapped portraits,
 * bundled pixel font, letterbox/step banners, and F3 DebugOverlay.
 */
export class UIScene extends Phaser.Scene {
  constructor() {
    super('UIScene');
    this.isReady = false;
    this.useChunkyPortraits = false;
  }

  create() {
    this.activeResolve = null;
    this.isTyping = false;
    this.fullLineText = '';
    this.revealedCount = 0;
    this.typeTimer = null;
    this.lastSpeaker = null;
    this.lastPortraitKey = null;

    this.ensureUITextures();
    this.buildLetterbox();
    this.buildTopChapterTag();
    this.buildDialogueBox();
    this.buildCombatHud();
    this.buildStepBanner();
    this.buildFadeCurtain();
    this.bindAdvanceInputs();

    this.debugOverlay = new DebugOverlay(this);
    SoundManager.init(this);
    this.events.on('ui:blip', ({ speaker }) => SoundManager.playBlip(speaker));

    // Toggle between smooth 512 (LINEAR) and chunky 256 (NEAREST) portrait look
    this.input.keyboard.on('keydown-P', () => this.togglePortraitMode());

    this.isReady = true;
    this.events.emit('ui-ready');
  }

  update() {
    if (this.debugOverlay) {
      this.debugOverlay.update();
    }
  }

  ensureUITextures() {
    if (!this.textures.exists('ui_panel_9slice')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      // 24x24 9-slice panel: 8px borders, dark violet-black fill, gold border + corner ornaments
      g.fillStyle(0x110e1a, 0.96);
      g.fillRect(0, 0, 24, 24);
      g.lineStyle(2, 0xd4a83a, 1);
      g.strokeRect(1, 1, 22, 22);
      g.lineStyle(1, 0x382c42, 1);
      g.strokeRect(3, 3, 18, 18);
      // Corner gold pips
      g.fillStyle(0xf3e3a0, 1);
      g.fillRect(0, 0, 3, 3);
      g.fillRect(21, 0, 3, 3);
      g.fillRect(0, 21, 3, 3);
      g.fillRect(21, 21, 3, 3);
      g.generateTexture('ui_panel_9slice', 24, 24);
      g.destroy();
    }

    if (!this.textures.exists('ui_arrow_down')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xf3e3a0, 1);
      g.fillRect(0, 0, 10, 2);
      g.fillRect(2, 2, 6, 2);
      g.fillRect(4, 4, 2, 2);
      g.generateTexture('ui_arrow_down', 10, 6);
      g.destroy();
    }
  }

  makePixelText(x, y, text, scale = 2, tint = 0xeef1fa) {
    if (this.cache.bitmapFont.exists('pixel_font')) {
      return this.add.bitmapText(x, y, 'pixel_font', text, 10 * scale).setTint(tint);
    }
    return this.add.text(x, y, text, {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: `${10 * scale}px`,
      color: `#${tint.toString(16).padStart(6, '0')}`
    });
  }

  setTextValue(obj, value) {
    if (!obj) return;
    obj.setText(value);
  }

  setTextColor(obj, hexStr) {
    if (!obj) return;
    const colorInt = Phaser.Display.Color.HexStringToColor(hexStr).color;
    if (obj.type === 'BitmapText') {
      obj.setTint(colorInt);
    } else {
      obj.setColor(hexStr);
    }
  }

  buildLetterbox() {
    const barH = 52;
    this.letterboxTop = this.add
      .rectangle(0, -barH, SCREEN_WIDTH, barH, 0x03040a, 0.98)
      .setOrigin(0, 0)
      .setDepth(5);
    this.letterboxBottom = this.add
      .rectangle(0, SCREEN_HEIGHT, SCREEN_WIDTH, barH, 0x03040a, 0.98)
      .setOrigin(0, 0)
      .setDepth(5);
  }

  setLetterbox(active, duration = 450) {
    const barH = 52;
    this.tweens.add({
      targets: this.letterboxTop,
      y: active ? 0 : -barH,
      duration,
      ease: 'Quad.easeOut'
    });
    this.tweens.add({
      targets: this.letterboxBottom,
      y: active ? SCREEN_HEIGHT - barH : SCREEN_HEIGHT,
      duration,
      ease: 'Quad.easeOut'
    });
  }

  buildTopChapterTag() {
    this.chapterTag = this.makePixelText(
      28,
      20,
      'PROLOGUE  |  SCENE 1: A SMALL CABIN AT NIGHT',
      1.6,
      0x8e9cc2
    ).setAlpha(0.85);
  }

  buildDialogueBox() {
    const boxW = 1160;
    const boxH = 148;
    const boxX = (SCREEN_WIDTH - boxW) / 2;
    const boxY = SCREEN_HEIGHT - boxH - 22;

    this.boxMetrics = { boxX, boxY, boxW, boxH };
    this.dialogueContainer = this.add.container(0, 0).setDepth(20).setVisible(false);

    // Large JRPG/VN-style bust portraits rising above the dialogue box (left = Jaden, right = Seris)
    this.leftPortraitX = boxX + 128;
    this.rightPortraitX = boxX + boxW - 134;
    const portraitBottomY = boxY + boxH - 3;

    this.portraitLeft = this.add
      .image(this.leftPortraitX, portraitBottomY, 'portrait_jaden')
      .setOrigin(0.5, 1.0)
      .setDisplaySize(216, 216)
      .setVisible(false);

    this.portraitRight = this.add
      .image(this.rightPortraitX, portraitBottomY, 'portrait_seris_neutral')
      .setOrigin(0.5, 1.0)
      .setDisplaySize(264, 264)
      .setVisible(false);

    // Subtle idle breathing on both bust portraits
    this.tweens.add({
      targets: [this.portraitLeft, this.portraitRight],
      scaleY: '+=0.008',
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    const shadow = this.add
      .rectangle(boxX + boxW / 2 + 4, boxY + boxH / 2 + 5, boxW, boxH, 0x000000, 0.72)
      .setOrigin(0.5);

    this.boxBg = this.add
      .nineslice(boxX + boxW / 2, boxY + boxH / 2, 'ui_panel_9slice', 0, boxW, boxH, 8, 8, 8, 8)
      .setOrigin(0.5);

    // Speaker nameplate tab sitting on top edge of the box
    this.nameplateBg = this.add
      .nineslice(boxX + 140, boxY - 2, 'ui_panel_9slice', 0, 224, 34, 6, 6, 6, 6)
      .setOrigin(0.5);

    this.speakerText = this.makePixelText(boxX + 140, boxY - 2, '', 1.8, 0xe2cba8).setOrigin(0.5);

    // Dialogue / stage-direction body text
    this.dialogueText = this.makePixelText(boxX + 40, boxY + 26, '', 2.0, 0xeef1fa);
    if (this.dialogueText.setMaxWidth) {
      this.dialogueText.setMaxWidth(boxW - 340);
    } else if (this.dialogueText.setWordWrapWidth) {
      this.dialogueText.setWordWrapWidth(boxW - 340);
    }

    // Centered bottom bobbing triangle arrow (matching reference images 1, 3, 6)
    this.promptArrow = this.add
      .image(SCREEN_WIDTH / 2, boxY + boxH - 8, 'ui_arrow_down')
      .setScale(1.8)
      .setOrigin(0.5);

    this.promptText = this.makePixelText(boxX + boxW - 22, boxY + boxH - 18, '[SPACE / SHIFT]', 1.3, 0xf3e3a0)
      .setOrigin(1, 0.5);

    this.tweens.add({
      targets: this.promptArrow,
      y: boxY + boxH - 3,
      duration: 480,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Portraits sit IN FRONT OF the dialogue box (matching reference images 3, 4, 5),
    // with nameplate and text layered above so text is always readable.
    this.dialogueContainer.add([
      shadow,
      this.boxBg,
      this.portraitLeft,
      this.portraitRight,
      this.nameplateBg,
      this.speakerText,
      this.dialogueText,
      this.promptArrow,
      this.promptText
    ]);
  }

  buildStepBanner() {
    this.stepBanner = this.add.container(SCREEN_WIDTH / 2, SCREEN_HEIGHT - 86).setDepth(25).setVisible(false);

    const bg = this.add
      .nineslice(0, 0, 'ui_panel_9slice', 0, 760, 78, 8, 8, 8, 8)
      .setOrigin(0.5);

    const title = this.makePixelText(0, -14, 'STEP 1 COMPLETE - SCENE 1 CABIN CUTSCENE', 1.8, 0xf3e3a0).setOrigin(0.5);
    const hint = this.makePixelText(
      0,
      14,
      'Press [R] to replay  |  [F3] Debug  |  [P] Portrait filter',
      1.4,
      0xcbd5f0
    ).setOrigin(0.5);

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
    this.input.keyboard.on('keydown-SHIFT', onAdvance);
    this.input.on('pointerdown', onAdvance);
  }

  resolvePortraitKey(entry) {
    const { portrait, portraitChar, expr = 'neutral' } = entry;
    const candidates = [];
    if (portraitChar) {
      candidates.push(`portrait_${portraitChar}_${expr}`);
      candidates.push(`portrait_${portraitChar}_neutral`);
    }
    if (portrait) {
      candidates.push(portrait);
    }

    for (let i = 0; i < candidates.length; i += 1) {
      const k = candidates[i];
      if (this.textures.exists(k)) {
        return k;
      }
    }
    return null;
  }

  togglePortraitMode() {
    this.useChunkyPortraits = !this.useChunkyPortraits;
    const filter = this.useChunkyPortraits
      ? Phaser.Textures.FilterMode.NEAREST
      : Phaser.Textures.FilterMode.LINEAR;

    Object.entries(ASSET_MANIFEST).forEach(([key, entry]) => {
      if (entry && entry.filter === 'linear' && this.textures.exists(key)) {
        this.textures.get(key).setFilter(filter);
      }
    });
    console.info(`[UIScene] Portrait filter: ${this.useChunkyPortraits ? 'NEAREST (chunky)' : 'LINEAR (smooth 512)'}`);
  }

  showDialogueLine(entry) {
    const { type, speaker, accent = '#e2cba8', text } = entry;
    const isNarration = type === 'narrate' || !speaker;
    const { boxX, boxY, boxW } = this.boxMetrics;

    this.stepBanner.setVisible(false);
    this.dialogueContainer.setVisible(true);

    if (isNarration) {
      this.nameplateBg.setVisible(false);
      this.speakerText.setVisible(false);
      this.portraitLeft.setAlpha(0.32).setTint(0x707890);
      this.portraitRight.setAlpha(0.32).setTint(0x707890);
      this.lastSpeaker = null;

      this.dialogueText.setPosition(boxX + 48, boxY + 32);
      if (this.dialogueText.setMaxWidth) this.dialogueText.setMaxWidth(boxW - 96);
      else if (this.dialogueText.setWordWrapWidth) this.dialogueText.setWordWrapWidth(boxW - 96);
      this.setTextColor(this.dialogueText, '#b9c4de');
    } else {
      this.nameplateBg.setVisible(true);
      this.speakerText.setVisible(true);
      this.setTextValue(this.speakerText, speaker);
      this.setTextColor(this.speakerText, accent);

      const isSeris = entry.portraitChar === 'seris' || speaker === 'Dark Elf';
      const activeImg = isSeris ? this.portraitRight : this.portraitLeft;
      const inactiveImg = isSeris ? this.portraitLeft : this.portraitRight;
      const activeBaseX = isSeris ? this.rightPortraitX : this.leftPortraitX;
      const slideOffset = isSeris ? 22 : -22;
      const targetSize = isSeris ? 264 : 216;

      // Position nameplate on the active speaker's side of the text area
      const tabX = isSeris ? boxX + 140 : boxX + 340;
      this.nameplateBg.setX(tabX);
      this.speakerText.setX(tabX);

      if (inactiveImg.visible) {
        inactiveImg.setAlpha(0.55).setTint(0x98a2bc);
      }

      const portraitKey = this.resolvePortraitKey(entry);
      if (portraitKey) {
        activeImg.setVisible(true).clearTint();
        const speakerChanged = this.lastSpeaker !== speaker;

        if (speakerChanged) {
          activeImg.setTexture(portraitKey);
          activeImg.setDisplaySize(targetSize, targetSize);
          activeImg.setX(activeBaseX + slideOffset);
          activeImg.setAlpha(0.35);
          this.tweens.add({
            targets: activeImg,
            x: activeBaseX,
            alpha: 1,
            duration: 160,
            ease: 'Quad.easeOut'
          });
        } else if (this.lastPortraitKey !== portraitKey) {
          activeImg.setAlpha(0.5);
          activeImg.setTexture(portraitKey);
          activeImg.setDisplaySize(targetSize, targetSize);
          activeImg.setX(activeBaseX + (isSeris ? -3 : 3));
          this.tweens.add({
            targets: activeImg,
            x: activeBaseX,
            alpha: 1,
            duration: 100,
            ease: 'Quad.easeOut'
          });
        } else {
          activeImg.setAlpha(1);
        }
        this.lastPortraitKey = portraitKey;
      }
      this.lastSpeaker = speaker;

      const textX = isSeris ? boxX + 42 : boxX + 256;
      const textW = isSeris
        ? (boxW - 340)
        : (this.portraitRight.visible ? boxW - 548 : boxW - 320);
      this.dialogueText.setPosition(textX, boxY + 26);
      if (this.dialogueText.setMaxWidth) this.dialogueText.setMaxWidth(textW);
      else if (this.dialogueText.setWordWrapWidth) this.dialogueText.setWordWrapWidth(textW);
      this.setTextColor(this.dialogueText, '#eef1fa');
    }

    this.dialogueText.setText('');
    this.fullLineText = text;
    this.revealedCount = 0;
    this.isTyping = true;
    this.promptText.setVisible(false);
    this.promptArrow.setVisible(false);

    if (this.typeTimer) {
      this.typeTimer.remove(false);
      this.typeTimer = null;
    }

    this.scheduleNextChar(speaker);

    return new Promise((resolve) => {
      this.activeResolve = resolve;
    });
  }

  scheduleNextChar(speaker) {
    if (!this.isTyping) return;
    if (this.revealedCount >= this.fullLineText.length) {
      this.finishTypingCurrentLine();
      return;
    }

    const ch = this.fullLineText[this.revealedCount];
    let delay = 18;
    if (ch === '.' || ch === '!' || ch === '?') delay = 110;
    else if (ch === ',' || ch === '—') delay = 65;

    this.typeTimer = this.time.delayedCall(delay, () => {
      if (!this.isTyping) return;
      this.revealedCount += 1;
      this.dialogueText.setText(this.fullLineText.slice(0, this.revealedCount));

      // Audio blip hook (no-op until audio assets exist)
      if (this.revealedCount % 2 === 1 && ch !== ' ') {
        this.events.emit('ui:blip', { speaker });
      }

      if (this.revealedCount >= this.fullLineText.length) {
        this.finishTypingCurrentLine();
      } else {
        this.scheduleNextChar(speaker);
      }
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
    this.promptArrow.setVisible(true);
  }

  handleAdvanceInput() {
    if (!this.activeResolve) return;

    if (this.isTyping) {
      this.finishTypingCurrentLine();
      return;
    }

    SoundManager.playAdvance();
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
    if (this.portraitLeft) this.portraitLeft.setVisible(false);
    if (this.portraitRight) this.portraitRight.setVisible(false);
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

  setChapterTag(text) {
    if (this.chapterTag) this.chapterTag.setText(text);
  }

  fadeToBlack(duration = 450) {
    this.tweens.killTweensOf(this.fadeCurtain);
    this.tweens.add({
      targets: this.fadeCurtain,
      alpha: 1,
      duration,
      ease: 'Quad.easeIn'
    });
  }

  buildCombatHud() {
    this.combatHud = this.add.container(0, 0).setDepth(15).setVisible(false);

    // Top-left Soul Knight-style status panel
    const panelBg = this.add.nineslice(156, 76, 'ui_panel_9slice', 0, 268, 92, 6, 6, 6, 6).setOrigin(0.5);

    this.hpBarBg = this.add.rectangle(156, 48, 224, 18, 0x1a1423, 1).setStrokeStyle(1, 0x47557a, 1);
    this.hpBarFill = this.add.rectangle(44, 48, 224, 16, 0xd91e36, 1).setOrigin(0, 0.5);
    this.hpBarText = this.makePixelText(156, 48, '500 / 500', 1.2, 0xffffff).setOrigin(0.5);

    this.anchorBarBg = this.add.rectangle(156, 72, 224, 14, 0x1a1423, 1).setStrokeStyle(1, 0x47557a, 1);
    this.anchorBarFill = this.add.rectangle(44, 72, 0, 12, 0x6a5c5d, 1).setOrigin(0, 0.5);
    this.anchorBarText = this.makePixelText(156, 72, 'ANCHOR 0%', 1.1, 0xf3e3a0).setOrigin(0.5);

    this.raijinBarBg = this.add.rectangle(156, 94, 224, 14, 0x1a1423, 1).setStrokeStyle(1, 0x47557a, 1);
    this.raijinBarFill = this.add.rectangle(44, 94, 0, 12, 0x5ceeff, 1).setOrigin(0, 0.5);
    this.raijinBarText = this.makePixelText(156, 94, 'RAIJIN LOCKED', 1.1, 0xc9faff).setOrigin(0.5);

    this.combatHud.add([
      panelBg,
      this.hpBarBg, this.hpBarFill, this.hpBarText,
      this.anchorBarBg, this.anchorBarFill, this.anchorBarText,
      this.raijinBarBg, this.raijinBarFill, this.raijinBarText
    ]);

    // Hexagonal skill badges bottom-left (Q, E, SPACE, R)
    const skillSpecs = [
      { key: 'Q', name: 'Lunge', x: 56, rim: 0x5ceeff },
      { key: 'E', name: 'Arc', x: 118, rim: 0x5ceeff },
      { key: 'SPC', name: 'Ward', x: 180, rim: 0x5ceeff },
      { key: 'R', name: 'Raijin', x: 248, rim: 0xd4a83a }
    ];
    this.skillBadges = skillSpecs.map((s) => {
      const hex = this.add
        .polygon(s.x, SCREEN_HEIGHT - 56, [0, -22, 19, -11, 19, 11, 0, 22, -19, 11, -19, -11], 0x110e1a, 0.95)
        .setStrokeStyle(2, s.rim, 1);
      const keyLbl = this.makePixelText(s.x, SCREEN_HEIGHT - 62, s.key, 1.3, 0xf3e3a0).setOrigin(0.5);
      const cdLbl = this.makePixelText(s.x, SCREEN_HEIGHT - 46, 'RDY', 1.0, 0xc9faff).setOrigin(0.5);
      this.combatHud.add([hex, keyLbl, cdLbl]);
      return { ...s, hex, cdLbl };
    });

    // Top-center Boss HP Bar
    const bossBg = this.add.nineslice(SCREEN_WIDTH / 2, 54, 'ui_panel_9slice', 0, 560, 44, 6, 6, 6, 6).setOrigin(0.5);
    this.bossNameText = this.makePixelText(SCREEN_WIDTH / 2, 41, 'SUBJECT-09: CHIMERA BEAR', 1.2, 0xff6b7f).setOrigin(0.5);
    this.bossBarBg = this.add.rectangle(SCREEN_WIDTH / 2, 60, 512, 12, 0x1a1423, 1).setStrokeStyle(1, 0x6a5c5d, 1);
    this.bossBarFill = this.add.rectangle(SCREEN_WIDTH / 2 - 256, 60, 512, 10, 0xd91e36, 1).setOrigin(0, 0.5);
    this.bossHpText = this.makePixelText(SCREEN_WIDTH / 2, 60, '1500 / 1500', 1.0, 0xffffff).setOrigin(0.5);

    this.combatHud.add([bossBg, this.bossNameText, this.bossBarBg, this.bossBarFill, this.bossHpText]);
  }

  showCombatHud(visible) {
    if (this.combatHud) this.combatHud.setVisible(visible);
  }

  updateCombatHud(player, bear) {
    if (!this.combatHud || !this.combatHud.visible || !player) return;

    const hpPct = Phaser.Math.Clamp(player.hp / player.maxHp, 0, 1);
    this.hpBarFill.width = 224 * hpPct;
    this.hpBarText.setText(`${Math.ceil(player.hp)} / ${player.maxHp}`);

    const skills = player.skills;
    if (skills) {
      const ancPct = skills.anchorActive ? 1 : Phaser.Math.Clamp(skills.anchorGauge / 100, 0, 1);
      this.anchorBarFill.width = 224 * ancPct;
      this.anchorBarFill.setFillStyle(skills.anchorActive ? 0xf3e3a0 : 0xdec693);
      this.anchorBarText.setText(skills.anchorActive ? 'ANCHOR RELEASED' : `ANCHOR ${Math.floor(skills.anchorGauge)}%`);

      const raiPct = skills.anchorActive ? Phaser.Math.Clamp(skills.raijinGauge / 100, 0, 1) : 0;
      this.raijinBarFill.width = 224 * raiPct;
      this.raijinBarFill.setFillStyle(skills.canUseRaijin() ? 0xf8f3db : 0x5ceeff);
      this.raijinBarText.setText(
        !skills.anchorActive
          ? 'RAIJIN LOCKED'
          : (skills.canUseRaijin() ? 'RAIJIN READY [R]' : `RAIJIN ${Math.floor(skills.raijinGauge)}%`)
      );

      // Update skill badges
      const cds = [skills.cooldowns.q, skills.cooldowns.e, skills.cooldowns.space];
      for (let i = 0; i < 3; i += 1) {
        const cd = cds[i];
        this.skillBadges[i].cdLbl.setText(cd > 0.05 ? `${cd.toFixed(1)}s` : 'RDY');
        this.skillBadges[i].hex.setStrokeStyle(2, skills.anchorActive ? 0xd4a83a : 0x5ceeff, 1);
      }
      this.skillBadges[3].cdLbl.setText(skills.canUseRaijin() ? 'READY' : (skills.anchorActive ? `${Math.floor(skills.raijinGauge)}%` : 'LOCK'));
      this.skillBadges[3].hex.setStrokeStyle(2, skills.canUseRaijin() ? 0xf8f3db : 0x6a5c5d, 1);
    }

    if (bear) {
      const bhpPct = Phaser.Math.Clamp(bear.hp / bear.maxHp, 0, 1);
      this.bossBarFill.width = 512 * bhpPct;
      this.bossHpText.setText(`${Math.ceil(bear.hp)} / ${bear.maxHp}`);
      if (bear.undyingActive) {
        this.bossNameText.setText('UNDYING HALO - UNLEASH RAIJIN [R]');
      } else if (bear.phase === 2) {
        this.bossNameText.setText('SUBJECT-09: HALO OVERDRIVE');
      }
    }
  }

  showRetryBanner(onRetry) {
    this.hideDialogue();
    const banner = this.add.container(SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2);
    const bg = this.add.nineslice(0, 0, 'ui_panel_9slice', 0, 520, 110, 8, 8, 8, 8).setOrigin(0.5);
    const t1 = this.makePixelText(0, -18, 'DEFEATED IN THE CLEARING', 2.0, 0xff4757).setOrigin(0.5);
    const t2 = this.makePixelText(0, 18, 'Press [R] to retry the boss fight', 1.4, 0xeef1fa).setOrigin(0.5);
    banner.add([bg, t1, t2]);

    this.input.keyboard.once('keydown-R', () => {
      banner.destroy();
      if (onRetry) onRetry();
    });
  }

  showEndOfPrologue(onReplay) {
    this.hideDialogue();
    const card = this.add.container(SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2).setAlpha(0);
    const bg = this.add.nineslice(0, 0, 'ui_panel_9slice', 0, 680, 140, 8, 8, 8, 8).setOrigin(0.5);
    const title = this.makePixelText(0, -22, 'END OF PROLOGUE - VERUNDRA CHRONICLES', 2.0, 0xf3e3a0).setOrigin(0.5);
    const sub = this.makePixelText(0, 20, 'Press [R] to replay from Scene 1', 1.4, 0xcbd5f0).setOrigin(0.5);
    card.add([bg, title, sub]);

    this.tweens.add({ targets: card, alpha: 1, duration: 700, ease: 'Quad.easeOut' });
    this.input.keyboard.once('keydown-R', () => {
      card.destroy();
      if (onReplay) onReplay();
    });
  }
}
