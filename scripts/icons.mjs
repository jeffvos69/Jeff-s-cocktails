import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

function crc32(buf) {
  let c = ~0;
  for (const b of buf) {
    c ^= b;
    for (let i = 0; i < 8; i += 1) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const t = Buffer.from(type);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crc]);
}

function png(size, paint) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < size; x += 1) {
      const [r, g, b, a] = paint(x, y, size);
      const i = row + 1 + x * 4;
      raw[i] = r;
      raw[i + 1] = g;
      raw[i + 2] = b;
      raw[i + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function insideRound(x, y, left, top, width, height, radius) {
  const right = left + width;
  const bottom = top + height;
  if (x < left || y < top || x >= right || y >= bottom) return false;
  const cx = x < left + radius ? left + radius : x > right - radius ? right - radius : x;
  const cy = y < top + radius ? top + radius : y > bottom - radius ? bottom - radius : y;
  const dx = x + 0.5 - cx;
  const dy = y + 0.5 - cy;
  return dx * dx + dy * dy <= radius * radius;
}

function inTrapezoid(x, y, top, bottom, topW, bottomW, cx) {
  if (y < top || y > bottom) return false;
  const t = (y - top) / (bottom - top || 1);
  const half = (topW + (bottomW - topW) * t) / 2;
  return Math.abs(x - cx) <= half;
}

function paint(x, y, size, maskable) {
  const green = [24, 69, 59, 255];
  const white = [255, 255, 255, 255];
  const liquid = [232, 244, 239, 255];
  const pad = maskable ? size * 0.18 : size * 0.08;
  const radius = size * 0.22;
  if (!insideRound(x, y, pad, pad, size - pad * 2, size - pad * 2, radius)) return green;

  const cx = size / 2;
  const bowlTop = size * 0.26;
  const bowlBottom = size * 0.58;
  const rim = size * 0.42;
  const baseTop = size * 0.78;
  const stemW = size * 0.055;
  const footW = size * 0.28;

  if (inTrapezoid(x + 0.5, y + 0.5, bowlTop, bowlBottom, rim, size * 0.08, cx)) {
    const fillTop = bowlTop + (bowlBottom - bowlTop) * 0.42;
    if (y + 0.5 > fillTop) return liquid;
    return white;
  }
  if (Math.abs(x + 0.5 - cx) <= stemW / 2 && y >= bowlBottom && y <= baseTop) return white;
  if (insideRound(x, y, cx - footW / 2, baseTop, footW, size * 0.07, size * 0.03)) return white;
  return green;
}

const dir = path.resolve(import.meta.dirname, "../public/icons");
mkdirSync(dir, { recursive: true });
const files = [
  ["favicon-32.png", 32, false],
  ["apple-touch-icon.png", 180, false],
  ["icon-192.png", 192, false],
  ["icon-512.png", 512, false],
  ["icon-maskable-512.png", 512, true],
];
for (const [name, size, maskable] of files) {
  writeFileSync(path.join(dir, name), png(size, (x, y, s) => paint(x, y, s, maskable)));
}
console.log("icons written");
