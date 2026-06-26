import { chromium } from 'playwright';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs';

const OUT = '/home/ubuntu/nounrich-v2';
const URL = 'http://localhost:3000';

const browser = await chromium.launch({ headless: true });

// --- Desktop ---
const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await desktop.goto(URL, { waitUntil: 'networkidle' });
await desktop.waitForTimeout(1500);
await desktop.screenshot({ path: path.join(OUT, 'desktop-full.png'), fullPage: true });
await desktop.screenshot({ path: path.join(OUT, 'desktop-hero.png') });
await desktop.close();

// --- Mobile ---
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
await mobile.goto(URL, { waitUntil: 'networkidle' });
await mobile.waitForTimeout(1500);
await mobile.screenshot({ path: path.join(OUT, 'mobile-full.png'), fullPage: true });
await mobile.screenshot({ path: path.join(OUT, 'mobile-hero.png') });
await mobile.close();

await browser.close();

// --- Composite 2×2 grid ---
// Define a uniform cell size for the grid
const CELL_W = 1200;
const CELL_H = 960;
const gap = 24;
const totalW = CELL_W * 2 + gap * 3;
const totalH = CELL_H * 2 + gap * 3;

const files = [
  { file: path.join(OUT, 'desktop-hero.png'), label: 'Desktop Hero' },
  { file: path.join(OUT, 'desktop-full.png'), label: 'Desktop Full' },
  { file: path.join(OUT, 'mobile-hero.png'), label: 'Mobile Hero' },
  { file: path.join(OUT, 'mobile-full.png'), label: 'Mobile Full' },
];

// Resize each to fit within the cell, maintaining aspect ratio, then extend to cell size
const composite = [];
for (let i = 0; i < 4; i++) {
  const meta = await sharp(files[i].file).metadata();
  const col = i % 2;
  const row = Math.floor(i / 2);
  const left = gap + col * (CELL_W + gap);
  const top = gap + row * (CELL_H + gap);

  // Resize to fit within cell, then extend with black padding
  const resized = await sharp(files[i].file)
    .resize({ width: CELL_W, height: CELL_H, fit: 'inside', withoutEnlargement: false })
    .toBuffer();

  const resizedMeta = await sharp(resized).metadata();
  const rw = resizedMeta.width;
  const rh = resizedMeta.height;

  // Center the image within the cell, pad with black
  const padLeft = Math.floor((CELL_W - rw) / 2);
  const padTop = Math.floor((CELL_H - rh) / 2);

  const canvas = sharp({
    create: {
      width: CELL_W,
      height: CELL_H,
      channels: 4,
      background: { r: 7, g: 7, b: 7, alpha: 1 },
    },
  }).composite([{ input: resized, top: padTop, left: padLeft }]);

  const cellBuf = await canvas.png().toBuffer();

  composite.push({
    input: cellBuf,
    top,
    left,
  });
}

const base = sharp({
  create: {
    width: totalW,
    height: totalH,
    channels: 4,
    background: { r: 7, g: 7, b: 7, alpha: 1 },
  },
});

await base
  .composite(composite)
  .jpeg({ quality: 92 })
  .toFile(path.join(OUT, 'preview.png'));

// Verify
const stat = fs.statSync(path.join(OUT, 'preview.png'));
console.log(`✅ preview.png — ${(stat.size / 1024).toFixed(0)} KB`);
