#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { ASSET_MANIFEST } from '../src/config/assetManifest.js';

function readPngDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  const sig = '89504e470d0a1a0a';
  if (buf.subarray(0, 8).toString('hex') !== sig) {
    throw new Error('Not a valid PNG signature');
  }
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20)
  };
}

let failures = 0;
let checkedReal = 0;
let placeholderCount = 0;

console.log('Key                            | Type     | Status       | Size / Details');
console.log('-------------------------------|----------|--------------|-------------------------');

for (const [key, entry] of Object.entries(ASSET_MANIFEST)) {
  const type = entry.type || (entry.frameWidth ? 'sheet' : 'image');
  if (!entry.path) {
    placeholderCount += 1;
    console.log(`${key.padEnd(30)} | ${type.padEnd(8)} | PLACEHOLDER  | ${entry.width || '?'}x${entry.height || '?'} (Tier ${entry.tier || 1})`);
    continue;
  }

  const fullPath = path.resolve('public', entry.path);
  if (!fs.existsSync(fullPath)) {
    failures += 1;
    console.log(`${key.padEnd(30)} | ${type.padEnd(8)} | MISSING FILE | ${entry.path}`);
    continue;
  }

  checkedReal += 1;
  try {
    const { width, height } = readPngDimensions(fullPath);
    if (type === 'sheet' && entry.frameWidth && entry.frameHeight) {
      const cols = width / entry.frameWidth;
      const rows = height / entry.frameHeight;
      if (!Number.isInteger(cols) || !Number.isInteger(rows)) {
        failures += 1;
        console.log(`${key.padEnd(30)} | ${type.padEnd(8)} | BAD GRID     | ${width}x${height} vs ${entry.frameWidth}x${entry.frameHeight}`);
        continue;
      }
      const totalFrames = cols * rows;
      let maxEnd = 0;
      if (entry.anims) {
        for (const anim of Object.values(entry.anims)) {
          if (anim.end > maxEnd) maxEnd = anim.end;
        }
      }
      if (maxEnd >= totalFrames) {
        failures += 1;
        console.log(`${key.padEnd(30)} | ${type.padEnd(8)} | BAD FRAMES   | maxEnd=${maxEnd} >= ${totalFrames}`);
        continue;
      }
    }
    console.log(`${key.padEnd(30)} | ${type.padEnd(8)} | OK           | ${width}x${height}`);
  } catch (err) {
    failures += 1;
    console.log(`${key.padEnd(30)} | ${type.padEnd(8)} | INVALID PNG  | ${err.message}`);
  }
}

const palPath = path.resolve('public/assets/palette.json');
if (!fs.existsSync(palPath)) {
  failures += 1;
  console.error('\n[FAIL] Missing public/assets/palette.json');
} else {
  const pal = JSON.parse(fs.readFileSync(palPath, 'utf8'));
  console.log(`\nPalette: ${pal.colors.length} colors (limit ${pal.maxColors})`);
  if (pal.colors.length > 64) failures += 1;
}

console.log(`\nSummary: ${checkedReal} real assets validated, ${placeholderCount} placeholder slots, ${failures} failures.`);
process.exit(failures > 0 ? 1 : 0);

