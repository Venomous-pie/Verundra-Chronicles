import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

// Minimal 5x7 pixel bitmap font for ASCII 32..126 (public domain / MIT)
const FONT_5X7 = {
  ' ': [0, 0, 0, 0, 0, 0, 0],
  '!': [4, 4, 4, 4, 4, 0, 4],
  '"': [10, 10, 10, 0, 0, 0, 0],
  '#': [10, 10, 31, 10, 31, 10, 10],
  '$': [4, 15, 20, 14, 5, 30, 4],
  '%': [24, 25, 2, 4, 8, 19, 3],
  '&': [12, 18, 20, 8, 21, 18, 13],
  "'": [4, 4, 8, 0, 0, 0, 0],
  '(': [2, 4, 8, 8, 8, 4, 2],
  ')': [8, 4, 2, 2, 2, 4, 8],
  '*': [0, 4, 21, 14, 21, 4, 0],
  '+': [0, 4, 4, 31, 4, 4, 0],
  ',': [0, 0, 0, 0, 0, 4, 8],
  '-': [0, 0, 0, 31, 0, 0, 0],
  '.': [0, 0, 0, 0, 0, 12, 12],
  '/': [0, 1, 2, 4, 8, 16, 0],
  '0': [14, 17, 19, 21, 25, 17, 14],
  '1': [4, 12, 4, 4, 4, 4, 14],
  '2': [14, 17, 1, 2, 4, 8, 31],
  '3': [31, 2, 4, 2, 1, 17, 14],
  '4': [2, 6, 10, 18, 31, 2, 2],
  '5': [31, 16, 30, 1, 1, 17, 14],
  '6': [6, 8, 16, 30, 17, 17, 14],
  '7': [31, 1, 2, 4, 8, 8, 8],
  '8': [14, 17, 17, 14, 17, 17, 14],
  '9': [14, 17, 17, 15, 1, 2, 12],
  ':': [0, 12, 12, 0, 12, 12, 0],
  ';': [0, 12, 12, 0, 12, 4, 8],
  '<': [2, 4, 8, 16, 8, 4, 2],
  '=': [0, 0, 31, 0, 31, 0, 0],
  '>': [8, 4, 2, 1, 2, 4, 8],
  '?': [14, 17, 1, 2, 4, 0, 4],
  '@': [14, 17, 1, 13, 21, 21, 14],
  'A': [14, 17, 17, 31, 17, 17, 17],
  'B': [30, 17, 17, 30, 17, 17, 30],
  'C': [14, 17, 16, 16, 16, 17, 14],
  'D': [28, 18, 17, 17, 17, 18, 28],
  'E': [31, 16, 16, 30, 16, 16, 31],
  'F': [31, 16, 16, 30, 16, 16, 16],
  'G': [14, 17, 16, 23, 17, 17, 15],
  'H': [17, 17, 17, 31, 17, 17, 17],
  'I': [14, 4, 4, 4, 4, 4, 14],
  'J': [7, 2, 2, 2, 2, 18, 12],
  'K': [17, 18, 20, 24, 20, 18, 17],
  'L': [16, 16, 16, 16, 16, 16, 31],
  'M': [17, 27, 21, 21, 17, 17, 17],
  'N': [17, 17, 25, 21, 19, 17, 17],
  'O': [14, 17, 17, 17, 17, 17, 14],
  'P': [30, 17, 17, 30, 16, 16, 16],
  'Q': [14, 17, 17, 17, 21, 18, 13],
  'R': [30, 17, 17, 30, 20, 18, 17],
  'S': [15, 16, 16, 14, 1, 1, 30],
  'T': [31, 4, 4, 4, 4, 4, 4],
  'U': [17, 17, 17, 17, 17, 17, 14],
  'V': [17, 17, 17, 17, 17, 10, 4],
  'W': [17, 17, 17, 21, 21, 27, 17],
  'X': [17, 17, 10, 4, 10, 17, 17],
  'Y': [17, 17, 10, 4, 4, 4, 4],
  'Z': [31, 1, 2, 4, 8, 16, 31],
  '[': [14, 8, 8, 8, 8, 8, 14],
  '\\': [0, 16, 8, 4, 2, 1, 0],
  ']': [14, 2, 2, 2, 2, 2, 14],
  '^': [4, 10, 17, 0, 0, 0, 0],
  '_': [0, 0, 0, 0, 0, 0, 31],
  '`': [8, 4, 2, 0, 0, 0, 0],
  'a': [0, 0, 14, 1, 15, 17, 15],
  'b': [16, 16, 22, 25, 17, 17, 30],
  'c': [0, 0, 14, 16, 16, 17, 14],
  'd': [1, 1, 13, 19, 17, 17, 15],
  'e': [0, 0, 14, 17, 31, 16, 14],
  'f': [6, 9, 8, 28, 8, 8, 8],
  'g': [0, 0, 15, 17, 15, 1, 14],
  'h': [16, 16, 22, 25, 17, 17, 17],
  'i': [4, 0, 12, 4, 4, 4, 14],
  'j': [2, 0, 6, 2, 2, 18, 12],
  'k': [16, 16, 18, 20, 24, 20, 18],
  'l': [12, 4, 4, 4, 4, 4, 14],
  'm': [0, 0, 26, 21, 21, 17, 17],
  'n': [0, 0, 22, 25, 17, 17, 17],
  'o': [0, 0, 14, 17, 17, 17, 14],
  'p': [0, 0, 30, 17, 30, 16, 16],
  'q': [0, 0, 15, 17, 15, 1, 1],
  'r': [0, 0, 22, 25, 16, 16, 16],
  's': [0, 0, 14, 16, 14, 1, 30],
  't': [8, 8, 28, 8, 8, 9, 6],
  'u': [0, 0, 17, 17, 17, 19, 13],
  'v': [0, 0, 17, 17, 17, 10, 4],
  'w': [0, 0, 17, 17, 21, 21, 10],
  'x': [0, 0, 17, 10, 4, 10, 17],
  'y': [0, 0, 17, 17, 15, 1, 14],
  'z': [0, 0, 31, 2, 4, 8, 31],
  '{': [6, 8, 8, 16, 8, 8, 6],
  '|': [4, 4, 4, 4, 4, 4, 4],
  '}': [12, 2, 2, 1, 2, 2, 12],
  '~': [0, 0, 8, 21, 2, 0, 0],
  '\u2014': [0, 0, 0, 31, 0, 0, 0],
  '\u2013': [0, 0, 0, 14, 0, 0, 0],
  '\u2026': [0, 0, 0, 0, 0, 0, 21]
};

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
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
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    raw[y * stride] = 0;
    rgba.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4);
  }
  const idat = zlib.deflateSync(raw);
  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))]);
}

const cellW = 8;
const cellH = 10;
const cols = 16;
const chars = Object.keys(FONT_5X7);
const rows = Math.ceil(chars.length / cols);
const imgW = cols * cellW;
const imgH = rows * cellH;
const rgba = Buffer.alloc(imgW * imgH * 4, 0);

const charXml = [];

chars.forEach((ch, idx) => {
  const col = idx % cols;
  const row = Math.floor(idx / cols);
  const ox = col * cellW + 1;
  const oy = row * cellH + 1;
  const glyph = FONT_5X7[ch];

  // Draw 1px dark drop shadow at (x+1, y+1) and white foreground at (x, y)
  for (let gy = 0; gy < 7; gy++) {
    const bits = glyph[gy];
    for (let gx = 0; gx < 5; gx++) {
      if ((bits >> (4 - gx)) & 1) {
        // Shadow
        const sx = ox + gx + 1;
        const sy = oy + gy + 1;
        const si = (sy * imgW + sx) * 4;
        rgba[si] = 10;
        rgba[si + 1] = 12;
        rgba[si + 2] = 22;
        rgba[si + 3] = 220;
      }
    }
  }
  for (let gy = 0; gy < 7; gy++) {
    const bits = glyph[gy];
    for (let gx = 0; gx < 5; gx++) {
      if ((bits >> (4 - gx)) & 1) {
        const px = ox + gx;
        const py = oy + gy;
        const pi = (py * imgW + px) * 4;
        rgba[pi] = 255;
        rgba[pi + 1] = 255;
        rgba[pi + 2] = 255;
        rgba[pi + 3] = 255;
      }
    }
  }

  const code = ch.charCodeAt(0);
  charXml.push(`    <char id="${code}" x="${col * cellW}" y="${row * cellH}" width="${cellW}" height="${cellH}" xoffset="0" yoffset="0" xadvance="7" page="0" chnl="15" />`);
});

const outDir = path.resolve('public/assets/fonts');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'pixel_font.png'), encodePNG(imgW, imgH, rgba));

const xml = `<?xml version="1.0"?>
<font>
  <info face="VerundraPixel" size="10" bold="0" italic="0" charset="" unicode="1" stretchH="100" smooth="0" aa="0" padding="0,0,0,0" spacing="1,1" />
  <common lineHeight="12" base="9" scaleW="${imgW}" scaleH="${imgH}" pages="1" packed="0" />
  <pages>
    <page id="0" file="pixel_font.png" />
  </pages>
  <chars count="${charXml.length}">
${charXml.join('\n')}
  </chars>
</font>
`;
fs.writeFileSync(path.join(outDir, 'pixel_font.xml'), xml);
fs.writeFileSync(path.join(outDir, 'LICENSE.txt'), 'VerundraPixel 5x7 Bitmap Font - CC0 / Public Domain (generated in-repo for Verundra Chronicles).\n');
console.log('Generated pixel_font.png and pixel_font.xml');

