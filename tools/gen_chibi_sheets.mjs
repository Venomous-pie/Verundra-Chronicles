import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

// Pure-Node PNG encoder + pixel-art chibi sprite rasterizer using Verundra's locked palette.
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}

function encodePNG(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * stride] = 0;
    rgba.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4);
  }
  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', zlib.deflateSync(raw)), pngChunk('IEND', Buffer.alloc(0))]);
}

function hex(h) {
  const s = h.replace('#', '');
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16), 255];
}

const C = {
  OUTLINE: hex('#201b1f'),
  OUTLINE_DARK: hex('#0e0b10'),
  SKIN_D: hex('#654239'),
  SKIN: hex('#8f5e4a'),
  SKIN_L: hex('#b07d5c'),
  HAIR_D: hex('#716465'),
  HAIR_M: hex('#ae9f91'),
  HAIR: hex('#ccc5b8'),
  HAIR_L: hex('#d7d5d2'),
  COAT_D: hex('#201b1f'),
  COAT: hex('#282329'),
  COAT_L: hex('#383235'),
  GOLD_D: hex('#a8802a'),
  GOLD: hex('#d4a83a'),
  GOLD_L: hex('#f3e3a0'),
  STEEL_D: hex('#6a5c5d'),
  STEEL: hex('#94928f'),
  STEEL_L: hex('#bbb8af'),
  EYE_RED: hex('#d91e36'),
  EYE_GLINT: hex('#fff0a8'),
  BOOT: hex('#4a2f2a'),
  CYAN: hex('#5ceeff'),
  BOOK_COV: hex('#7a5a1f'),
  BOOK_PAGE: hex('#f3e3a0'),
  BOWL: hex('#6e4c34'),
  STEW: hex('#ff8c3b'),
  STICK: hex('#8a6345'),

  J_SKIN_D: hex('#b8967c'),
  J_SKIN: hex('#e2cba8'),
  J_HAIR_D: hex('#2a2321'),
  J_HAIR_L: hex('#4a3b34'),
  J_TUNIC_D: hex('#ae9f91'),
  J_TUNIC: hex('#d8cfc0'),
  J_PANTS: hex('#282329'),
  J_BLANKET: hex('#523825'),
  J_BLANKET_L: hex('#6e4c34'),

  BEAR_D: hex('#0e0b10'),
  BEAR: hex('#1b171c'),
  BEAR_L: hex('#2a2229'),
  BEAR_RIM: hex('#d91e36'),
  BEAR_HALO: hex('#b8142c'),
  BEAR_SCAR: hex('#ccc5b8'),
  MAN_SKIN: hex('#d7d5d2'),
  MAN_SHADE: hex('#94928f')
};

class Canvas {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.buf = Buffer.alloc(w * h * 4, 0);
  }

  px(x, y, col) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
    const i = (iy * this.w + ix) * 4;
    this.buf[i] = col[0];
    this.buf[i + 1] = col[1];
    this.buf[i + 2] = col[2];
    this.buf[i + 3] = col[3];
  }

  getA(x, y) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0;
    return this.buf[(y * this.w + x) * 4 + 3];
  }

  rect(x, y, w, h, col) {
    for (let dy = 0; dy < h; dy += 1) {
      for (let dx = 0; dx < w; dx += 1) {
        this.px(x + dx, y + dy, col);
      }
    }
  }

  ellipse(cx, cy, rx, ry, col) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y += 1) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) this.px(x, y, col);
      }
    }
  }

  applyOutline(outlineCol) {
    const copy = Buffer.from(this.buf);
    for (let y = 0; y < this.h; y += 1) {
      for (let x = 0; x < this.w; x += 1) {
        if (copy[(y * this.w + x) * 4 + 3] > 0) continue;
        const hasNeighbor =
          (x > 0 && copy[(y * this.w + (x - 1)) * 4 + 3] > 0) ||
          (x < this.w - 1 && copy[(y * this.w + (x + 1)) * 4 + 3] > 0) ||
          (y > 0 && copy[((y - 1) * this.w + x) * 4 + 3] > 0) ||
          (y < this.h - 1 && copy[((y + 1) * this.w + x) * 4 + 3] > 0);
        if (hasNeighbor) {
          this.px(x, y, outlineCol);
        }
      }
    }
  }

  blitTo(sheetBuf, sheetW, ox, oy) {
    for (let y = 0; y < this.h; y += 1) {
      for (let x = 0; x < this.w; x += 1) {
        const si = (y * this.w + x) * 4;
        if (this.buf[si + 3] === 0) continue;
        const di = ((oy + y) * sheetW + (ox + x)) * 4;
        sheetBuf[di] = this.buf[si];
        sheetBuf[di + 1] = this.buf[si + 1];
        sheetBuf[di + 2] = this.buf[si + 2];
        sheetBuf[di + 3] = this.buf[si + 3];
      }
    }
  }
}

// === SERIS CHIBI (48x48, feet pivot 24,44) ===
function drawSerisFrame(opts = {}) {
  const c = new Canvas(48, 48);
  const {
    bobY = 0,
    seated = false,
    step = 0,
    facing = 1,
    book = 'none', // none | open | closed
    look = 0, // -1 down, 0 front, 1 up
    armExt = 0,
    swordDraw = false,
    attackPhase = 0
  } = opts;

  const cx = 24;
  const footY = 44;
  const bodyY = (seated ? 32 : 30) + bobY;
  const headY = bodyY - 9;

  // Back long silver hair
  c.ellipse(cx - 2 * facing, headY + 4, 9, 10, C.HAIR_D);
  c.rect(cx - 8, headY + 2, 16, 12, C.HAIR_M);

  // Legs / feet (Soul Knight stubby chibi legs - lift UP, never detach!)
  if (!seated) {
    const lOff = step === 1 ? -2 : 0;
    const rOff = step === 2 ? -2 : 0;
    c.rect(cx - 5, footY - 4 + lOff, 3, 4 - lOff, C.BOOT);
    c.rect(cx + 2, footY - 4 + rOff, 3, 4 - rOff, C.BOOT);
  } else {
    c.rect(cx - 5, footY - 3, 4, 3, C.BOOT);
    c.rect(cx + 1, footY - 3, 4, 3, C.BOOT);
  }

  // Trapezoid coat body
  c.rect(cx - 6, bodyY, 12, 10, C.COAT);
  c.rect(cx - 5, bodyY + 1, 10, 8, C.COAT_L);
  // Gold front trim + buttons
  c.rect(cx - 1, bodyY + 1, 2, 8, C.GOLD_D);
  c.px(cx + 1, bodyY + 2, C.GOLD_L);
  c.px(cx + 1, bodyY + 5, C.GOLD_L);

  // Gold fringed epaulettes (iconic accent!)
  c.rect(cx - 8, bodyY - 1, 4, 3, C.GOLD);
  c.rect(cx - 8, bodyY - 1, 3, 1, C.GOLD_L);
  c.rect(cx + 4, bodyY - 1, 4, 3, C.GOLD);
  c.rect(cx + 5, bodyY - 1, 3, 1, C.GOLD_L);

  // Steel pauldron on left arm
  c.rect(cx - 8, bodyY + 2, 3, 4, C.STEEL);
  c.px(cx - 8, bodyY + 2, C.STEEL_L);

  // Sword at hip / half-drawn
  if (swordDraw) {
    c.rect(cx + 5, bodyY + 3, 9, 2, C.STEEL_L);
    c.px(cx + 12, bodyY + 2, C.CYAN);
  } else if (attackPhase > 0) {
    const swX = attackPhase === 1 ? cx - 10 : cx + 6;
    c.rect(swX, bodyY + 1, 11, 2, C.CYAN);
  } else {
    c.rect(cx - 9, bodyY + 5, 2, 7, C.STEEL_D);
    c.px(cx - 9, bodyY + 4, C.GOLD);
  }

  // Big chibi head (15x13)
  c.ellipse(cx, headY, 8, 7, C.SKIN);
  c.rect(cx - 5, headY - 4, 10, 4, C.SKIN_L);
  c.rect(cx - 5, headY + 3, 10, 3, C.SKIN_D);

  // Long pointed dark-elf ears (iconic!)
  c.rect(cx - 12, headY - 1, 5, 2, C.SKIN);
  c.px(cx - 13, headY - 2, C.SKIN_L);
  c.rect(cx + 7, headY - 1, 5, 2, C.SKIN);
  c.px(cx + 12, headY - 2, C.SKIN_L);

  // Red chibi eyes (2px tall, Soul Knight style)
  const eyeY = headY + 1 + look;
  c.rect(cx - 4, eyeY, 2, 2, C.EYE_RED);
  c.px(cx - 4, eyeY, C.EYE_GLINT);
  c.rect(cx + 2, eyeY, 2, 2, C.EYE_RED);
  c.px(cx + 2, eyeY, C.EYE_GLINT);

  // Silver-white hair crown + bangs + side braid
  c.ellipse(cx, headY - 5, 8, 4, C.HAIR_L);
  c.rect(cx - 7, headY - 6, 14, 3, C.HAIR_L);
  c.rect(cx - 8, headY - 4, 3, 8, C.HAIR);
  c.rect(cx + 5, headY - 4, 3, 7, C.HAIR);
  // Signature side braid
  c.rect(cx - 8, headY + 3, 2, 8, C.HAIR_L);
  c.px(cx - 8, headY + 5, C.HAIR_D);
  c.px(cx - 8, headY + 8, C.HAIR_D);

  // Props in hand
  if (book === 'open') {
    c.rect(cx - 5, bodyY + 5, 10, 4, C.BOOK_COV);
    c.rect(cx - 4, bodyY + 5, 8, 3, C.BOOK_PAGE);
    c.rect(cx, bodyY + 5, 1, 3, C.HAIR_D);
  } else if (book === 'closed') {
    c.rect(cx - 4, bodyY + 5, 7, 3, C.BOOK_COV);
    c.px(cx - 2, bodyY + 6, C.GOLD);
  } else if (book === 'bowl') {
    c.rect(cx + 4 + armExt, bodyY + 3, 7, 4, C.BOWL);
    c.rect(cx + 5 + armExt, bodyY + 3, 5, 1, C.STEW);
  } else if (book === 'stick') {
    c.rect(cx + 5, bodyY + 4, 9 + armExt, 2, C.STICK);
  }

  c.applyOutline(C.OUTLINE);
  return c;
}

// === JADEN CHIBI (48x48, feet pivot 24,44) ===
function drawJadenFrame(opts = {}) {
  const c = new Canvas(48, 48);
  const { pose = 'standing', bobY = 0, step = 0 } = opts;
  const cx = 24;
  const footY = 44;

  if (pose === 'lying' || pose === 'cough' || pose === 'pat') {
    const jerkY = pose === 'cough' ? -2 : (pose === 'pat' ? -1 : 0);
    // Lying horizontally on cot
    c.rect(12, 34 + bobY + jerkY, 10, 10, C.J_HAIR_D);
    c.ellipse(17, 39 + bobY + jerkY, 5, 4, C.J_SKIN);
    c.px(19, 38 + bobY + jerkY, C.OUTLINE_DARK);
    // Blanket + tunic torso
    c.rect(22, 35 + bobY, 16, 8, C.J_BLANKET);
    c.rect(23, 35 + bobY, 14, 3, C.J_BLANKET_L);
    c.rect(21, 36 + bobY, 4, 6, C.J_TUNIC);
    if (pose === 'pat') {
      c.rect(23, 33 + bobY, 3, 3, C.J_SKIN);
    }
    c.applyOutline(C.OUTLINE_DARK);
    return c;
  }

  const seated = pose === 'sitting' || pose === 'eat' || pose === 'bowl' || pose === 'stop';
  const bodyY = (seated ? 32 : 30) + bobY;
  const headY = bodyY - 9;

  if (!seated) {
    const lOff = step === 1 ? -2 : 0;
    const rOff = step === 2 ? -2 : 0;
    c.rect(cx - 5, footY - 4 + lOff, 3, 4 - lOff, C.J_PANTS);
    c.rect(cx + 2, footY - 4 + rOff, 3, 4 - rOff, C.J_PANTS);
  } else {
    c.rect(cx - 5, footY - 3, 4, 3, C.J_PANTS);
    c.rect(cx + 1, footY - 3, 4, 3, C.J_PANTS);
  }

  // Off-white modern tunic
  c.rect(cx - 6, bodyY, 12, 10, C.J_TUNIC);
  c.rect(cx - 5, bodyY + 1, 10, 8, C.J_TUNIC_D);
  c.rect(cx - 4, bodyY + 1, 8, 6, C.J_TUNIC);

  // Chibi head
  c.ellipse(cx, headY, 7, 7, C.J_SKIN);
  c.rect(cx - 4, headY + 3, 8, 3, C.J_SKIN_D);

  // Tired dark eyes
  c.rect(cx - 4, headY + 1, 2, 2, C.OUTLINE_DARK);
  c.rect(cx + 2, headY + 1, 2, 2, C.OUTLINE_DARK);

  // Messy black hair
  c.ellipse(cx, headY - 5, 8, 4, C.J_HAIR_D);
  c.rect(cx - 7, headY - 7, 14, 4, C.J_HAIR_D);
  c.px(cx - 5, headY - 8, C.J_HAIR_L);
  c.px(cx + 2, headY - 8, C.J_HAIR_L);
  c.rect(cx - 7, headY - 4, 2, 5, C.J_HAIR_D);
  c.rect(cx + 5, headY - 4, 2, 5, C.J_HAIR_D);

  if (pose === 'eat' || pose === 'bowl' || pose === 'stop') {
    c.rect(cx + 2, bodyY + 4, 6, 3, C.BOWL);
    c.rect(cx + 3, bodyY + 4, 4, 1, C.STEW);
  }

  c.applyOutline(C.OUTLINE_DARK);
  return c;
}

// === MONSTER BEAR CHIBI BOSS (128x112, pivot 64,106) ===
function drawBearFrame(opts = {}) {
  const c = new Canvas(128, 112);
  const { bobY = 0, rearUp = 0, lungeX = 0 } = opts;
  const cx = 64 + lungeX;
  const footY = 106;
  const bodyY = 58 + bobY - rearUp;

  // Heavy hind legs (extend upward when rearing up so torso stays connected)
  c.rect(cx - 28, footY - 18 - rearUp, 16, 18 + rearUp, C.BEAR);
  c.rect(cx + 12, footY - 18 - rearUp, 16, 18 + rearUp, C.BEAR);
  // Claws
  c.rect(cx - 30, footY - 4, 4, 4, C.BEAR_SCAR);
  c.rect(cx + 26, footY - 4, 4, 4, C.BEAR_SCAR);

  // Hunched armored torso
  c.ellipse(cx, bodyY + 10, 36, 26, C.BEAR);
  c.ellipse(cx, bodyY + 6, 30, 20, C.BEAR_L);
  // Angular shoulder armor plates + crimson rim highlights
  c.rect(cx - 40, bodyY - 8, 22, 18, C.BEAR_D);
  c.rect(cx - 40, bodyY - 8, 20, 2, C.BEAR_RIM);
  c.rect(cx + 18, bodyY - 8, 22, 18, C.BEAR_D);
  c.rect(cx + 20, bodyY - 8, 20, 2, C.BEAR_RIM);

  // Massive forearms
  c.rect(cx - 42, bodyY + 10, 14, 24, C.BEAR);
  c.rect(cx + 28, bodyY + 10, 14, 24, C.BEAR);
  c.rect(cx - 43, bodyY + 30, 4, 5, C.BEAR_RIM);
  c.rect(cx + 39, bodyY + 30, 4, 5, C.BEAR_RIM);

  // Mutant skull/snout
  c.ellipse(cx, bodyY - 14, 20, 16, C.BEAR);
  c.rect(cx - 12, bodyY - 18, 24, 14, C.BEAR_L);
  // Surgical scars
  c.rect(cx - 10, bodyY - 22, 8, 2, C.BEAR_SCAR);
  c.rect(cx + 6, bodyY - 10, 7, 2, C.BEAR_SCAR);
  // Glowing crimson eyes
  c.rect(cx - 9, bodyY - 16, 5, 3, C.BEAR_RIM);
  c.px(cx - 7, bodyY - 15, C.EYE_GLINT);
  c.rect(cx + 4, bodyY - 16, 5, 3, C.BEAR_RIM);
  c.px(cx + 6, bodyY - 15, C.EYE_GLINT);

  c.applyOutline(C.OUTLINE_DARK);
  return c;
}

function writeSheet(frames, fw, fh, cols, outPath) {
  const rows = Math.ceil(frames.length / cols);
  const w = cols * fw;
  const h = rows * fh;
  const sheet = Buffer.alloc(w * h * 4, 0);
  frames.forEach((f, idx) => {
    const ox = (idx % cols) * fw;
    const oy = Math.floor(idx / cols) * fh;
    f.blitTo(sheet, w, ox, oy);
  });
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, encodePNG(w, h, sheet));
  console.log(`Generated ${outPath} (${w}x${h}, ${frames.length} frames)`);
}

// 1. Seris 63 frames (8x8 grid, 48x48)
const serisFrames = [];
for (let i = 0; i < 3; i += 1) serisFrames.push(drawSerisFrame({ seated: true, book: 'open', bobY: i === 1 ? 1 : 0 })); // 0..2 readIdle
for (let i = 0; i < 4; i += 1) serisFrames.push(drawSerisFrame({ seated: true, book: 'open', bobY: i % 2, armExt: i === 2 ? 2 : 0 })); // 3..6 turnPage
for (let i = 0; i < 2; i += 1) serisFrames.push(drawSerisFrame({ seated: true, book: 'closed', look: -1, bobY: i })); // 7..8 lookUp
for (let i = 0; i < 4; i += 1) serisFrames.push(drawSerisFrame({ seated: true, book: i < 2 ? 'open' : 'closed' })); // 9..12 bookClose
for (let i = 0; i < 3; i += 1) serisFrames.push(drawSerisFrame({ seated: true, book: 'closed', look: 1 })); // 13..15 glanceDown
for (let i = 0; i < 4; i += 1) serisFrames.push(drawSerisFrame({ seated: true, book: 'stick', armExt: i === 2 ? 3 : 0 })); // 16..19 pokeFire
for (let i = 0; i < 5; i += 1) serisFrames.push(drawSerisFrame({ seated: true, book: i > 2 ? 'bowl' : 'none', armExt: i === 4 ? 2 : 0 })); // 20..24 ladle
for (let i = 0; i < 2; i += 1) serisFrames.push(drawSerisFrame({ seated: true, book: 'bowl', armExt: 3 })); // 25..26 holdOutBowl
for (let i = 0; i < 4; i += 1) serisFrames.push(drawSerisFrame({ seated: true, book: i < 2 ? 'closed' : 'none', bobY: i === 2 ? 2 : 0 })); // 27..30 setBookDown
for (let i = 0; i < 4; i += 1) serisFrames.push(drawSerisFrame({ seated: i === 0, bobY: i === 1 ? -2 : 0 })); // 31..34 snapToFeet
for (let i = 0; i < 3; i += 1) serisFrames.push(drawSerisFrame({ bobY: i === 1 ? 1 : 0 })); // 35..37 standing_idle
for (let i = 0; i < 3; i += 1) serisFrames.push(drawSerisFrame({ swordDraw: i > 0 })); // 38..40 drawSwordHalf
for (let i = 0; i < 4; i += 1) serisFrames.push(drawSerisFrame({ bobY: i % 2, swordDraw: true })); // 41..44 idle
for (let i = 0; i < 6; i += 1) serisFrames.push(drawSerisFrame({ bobY: i % 2 === 0 ? -1 : 0, step: (i % 2) + 1, swordDraw: true })); // 45..50 run
for (let i = 0; i < 4; i += 1) serisFrames.push(drawSerisFrame({ attackPhase: i === 1 || i === 2 ? 2 : 1 })); // 51..54 attack1
for (let i = 0; i < 4; i += 1) serisFrames.push(drawSerisFrame({ attackPhase: i === 1 || i === 2 ? 2 : 1, bobY: -1 })); // 55..58 attack2
for (let i = 0; i < 4; i += 1) serisFrames.push(drawSerisFrame({ attackPhase: i === 1 || i === 2 ? 2 : 1, step: 1 })); // 59..62 attack3
writeSheet(serisFrames, 48, 48, 8, 'public/assets/characters/seris/seris.png');

// 2. Jaden 40 frames (8x5 grid, 48x48)
const jadenFrames = [];
for (let i = 0; i < 3; i += 1) jadenFrames.push(drawJadenFrame({ pose: 'lying', bobY: i === 1 ? -1 : 0 })); // 0..2 lying_idle
for (let i = 0; i < 3; i += 1) jadenFrames.push(drawJadenFrame({ pose: 'cough', bobY: i % 2 })); // 3..5 lying_cough
for (let i = 0; i < 4; i += 1) jadenFrames.push(drawJadenFrame({ pose: 'pat', bobY: i % 2 })); // 6..9 lying_patPockets
for (let i = 0; i < 6; i += 1) jadenFrames.push(drawJadenFrame({ pose: i < 3 ? 'cough' : 'sitting', bobY: i === 2 ? -1 : 0 })); // 10..15 struggleSitUp
for (let i = 0; i < 3; i += 1) jadenFrames.push(drawJadenFrame({ pose: 'sitting', bobY: i === 1 ? 1 : 0 })); // 16..18 sitting_idle
for (let i = 0; i < 3; i += 1) jadenFrames.push(drawJadenFrame({ pose: 'sitting', bobY: i === 1 ? 1 : 0 })); // 19..21 sitting_stareFire
for (let i = 0; i < 3; i += 1) jadenFrames.push(drawJadenFrame({ pose: 'bowl', bobY: i % 2 })); // 22..24 sitting_takeBowl
for (let i = 0; i < 4; i += 1) jadenFrames.push(drawJadenFrame({ pose: 'eat', bobY: i % 2 })); // 25..28 sitting_eat
for (let i = 0; i < 2; i += 1) jadenFrames.push(drawJadenFrame({ pose: 'stop' })); // 29..30 sitting_spoonStop
for (let i = 0; i < 3; i += 1) jadenFrames.push(drawJadenFrame({ pose: 'standing', bobY: i === 1 ? 1 : 0 })); // 31..33 idle
for (let i = 0; i < 6; i += 1) jadenFrames.push(drawJadenFrame({ pose: 'standing', bobY: i % 2 === 0 ? -1 : 0, step: (i % 2) + 1 })); // 34..39 run
writeSheet(jadenFrames, 48, 48, 8, 'public/assets/characters/jaden/jaden.png');

// 3. Bear 12 frames (4x3 grid, 128x112) + embedded man + halo + chain
const bearFrames = [];
for (let i = 0; i < 3; i += 1) bearFrames.push(drawBearFrame({ bobY: i === 1 ? 2 : 0 })); // 0..2 idle
for (let i = 0; i < 4; i += 1) bearFrames.push(drawBearFrame({ bobY: i % 2 === 0 ? -2 : 1 })); // 3..6 walk
for (let i = 0; i < 3; i += 1) bearFrames.push(drawBearFrame({ lungeX: i === 1 ? 6 : 0 })); // 7..9 swipe/charge
for (let i = 0; i < 2; i += 1) bearFrames.push(drawBearFrame({ rearUp: i === 0 ? 8 : 0 })); // 10..11 slam/roar
writeSheet(bearFrames, 128, 112, 4, 'public/assets/characters/bear/bear_body.png');

// Embedded man (24x26)
const man = new Canvas(24, 26);
man.ellipse(12, 7, 4, 4, C.MAN_SKIN);
man.rect(8, 11, 8, 12, C.MAN_SHADE);
man.rect(10, 12, 4, 10, C.MAN_SKIN);
man.rect(4, 12, 4, 7, C.MAN_SKIN);
man.rect(16, 12, 4, 7, C.MAN_SKIN);
man.px(10, 7, C.OUTLINE_DARK);
man.px(13, 7, C.OUTLINE_DARK);
man.applyOutline(C.OUTLINE_DARK);
fs.writeFileSync('public/assets/characters/bear/bear_embedded_man.png', encodePNG(24, 26, man.buf));

// Broken dark-red halo (36x14)
const halo = new Canvas(36, 14);
for (let x = 3; x <= 32; x += 1) {
  for (let y = 2; y <= 11; y += 1) {
    const nx = (x - 18) / 14;
    const ny = (y - 7) / 4.5;
    const r = nx * nx + ny * ny;
    if (r >= 0.55 && r <= 1.05 && !(x > 22 && y < 7)) {
      halo.px(x, y, r > 0.85 ? C.BEAR_HALO : C.BEAR_RIM);
    }
  }
}
fs.writeFileSync('public/assets/characters/bear/bear_halo.png', encodePNG(36, 14, halo.buf));

// Chain (8x26)
const chain = new Canvas(8, 26);
for (let y = 1; y < 24; y += 5) {
  chain.rect(2, y, 4, 4, C.STEEL_D);
  chain.px(3, y + 1, C.STEEL);
}
chain.applyOutline(C.OUTLINE_DARK);
fs.writeFileSync('public/assets/characters/bear/bear_chain.png', encodePNG(8, 26, chain.buf));
console.log('Generated bear parts!');
