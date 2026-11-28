#!/usr/bin/env node
// Builds screenshots/hero.png, the README's first image: one VS Code window cut into three slanted strips, Hot Neon,
// Soft and Paper from left to right. Run it after retaking the VS Code screenshots: node scripts/hero.mjs
// Plain Node, no dependencies: reads and writes 8-bit RGBA PNGs without interlacing (what macOS screenshots are).
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'screenshots');
const SOURCES = ['vscode-hot-neon.png', 'vscode-hot-neon-soft.png', 'vscode-hot-neon-paper.png'];
const SLANT = 0.3; // horizontal shift of each cut per pixel of height

function readPng(file) {
  const buf = fs.readFileSync(file);
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error(`${file}: not a PNG`);
  let pos = 8, width, height, idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos), type = buf.toString('ascii', pos + 4, pos + 8), data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      if (data[8] !== 8 || data[9] !== 6 || data[12] !== 0) throw new Error(`${file}: needs 8-bit RGBA without interlacing`);
    } else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    pos += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat)), bpp = 4, stride = width * bpp;
  const px = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)], line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[y * stride + x - bpp] : 0, b = y ? px[(y - 1) * stride + x] : 0, c = x >= bpp && y ? px[(y - 1) * stride + x - bpp] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      const pred = [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][filter];
      if (pred === undefined) throw new Error(`${file}: unknown filter ${filter}`);
      px[y * stride + x] = (line[x] + pred) & 0xff;
    }
  }
  return { width, height, px };
}

function writePng(file, { width, height, px }) {
  const stride = width * 4, raw = Buffer.alloc(height * (stride + 1));
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 1; // Sub filter: compresses screenshots well
    for (let x = 0; x < stride; x++) raw[y * (stride + 1) + 1 + x] = (px[y * stride + x] - (x >= 4 ? px[y * stride + x - 4] : 0)) & 0xff;
  }
  const chunk = (type, data) => {
    const out = Buffer.alloc(12 + data.length);
    out.writeUInt32BE(data.length, 0);
    out.write(type, 4, 'ascii');
    data.copy(out, 8);
    out.writeUInt32BE(zlib.crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
    return out;
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr.set([8, 6, 0, 0, 0], 8);
  fs.writeFileSync(file, Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]));
}

const images = SOURCES.map((f) => readPng(path.join(dir, f)));
const { width, height } = images[0];
if (images.some((i) => i.width !== width || i.height !== height)) throw new Error('the screenshots differ in size');
const out = Buffer.alloc(width * height * 4);
for (let y = 0; y < height; y++) {
  // The two cuts, at a third and two thirds of the width through the middle row, slanting to the right towards the top.
  const cuts = [1, 2].map((i) => (width * i) / 3 + SLANT * (height / 2 - y));
  for (let x = 0; x < width; x++) {
    // Each source's share of this pixel; a cut through it splits it between the two sides (1 px anti-aliasing).
    const t0 = Math.min(1, Math.max(0, cuts[0] - x)), t1 = Math.min(1, Math.max(0, cuts[1] - x));
    const weights = [t0, t1 - t0, 1 - t1];
    for (let c = 0; c < 4; c++) {
      let v = 0;
      weights.forEach((w, i) => (v += w * images[i].px[(y * width + x) * 4 + c]));
      out[(y * width + x) * 4 + c] = Math.round(v);
    }
  }
}
writePng(path.join(dir, 'hero.png'), { width, height, px: out });
console.log('wrote screenshots/hero.png');
