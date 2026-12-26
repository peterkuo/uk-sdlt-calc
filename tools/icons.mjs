// Original geometric house-roof & tax-band mark for UK Stamp Duty Calculator.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function isRoofOrBand(u, v) {
  // Architectural pitched roof outline + three crisp horizontal band bars inside.
  const cx = u - 0.5;
  const roofTop = 0.20;
  const eaveY = 0.48;
  const baseY = 0.78;
  const halfW = 0.30;
  const stroke = 0.055;

  // Roof slopes: from (0.5, roofTop) to (0.5 +- halfW, eaveY)
  const slopeY = roofTop + (Math.abs(cx) / halfW) * (eaveY - roofTop);
  if (Math.abs(cx) <= halfW + 0.025 && Math.abs(v - slopeY) <= stroke * 0.78 && v >= roofTop - 0.01 && v <= eaveY + 0.02) {
    return true;
  }
  // Side walls
  const wallX = 0.24;
  if (v >= eaveY - 0.01 && v <= baseY && Math.abs(Math.abs(cx) - wallX) <= stroke * 0.58) {
    return true;
  }
  // Foundation / bottom bar
  if (Math.abs(cx) <= wallX + stroke * 0.58 && Math.abs(v - baseY) <= stroke * 0.55) {
    return true;
  }
  // Two internal horizontal tax-band bars
  if (Math.abs(cx) <= 0.14 && (Math.abs(v - 0.54) <= 0.028 || Math.abs(v - 0.65) <= 0.028)) {
    return true;
  }
  return false;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let hits = 0;
      for (let sy = 0; sy < 2; sy++) {
        for (let sx = 0; sx < 2; sx++) {
          const u = (x + (sx + 0.5) * 0.5) / n;
          const v = (y + (sy + 0.5) * 0.5) / n;
          if (isRoofOrBand(u, v)) hits++;
        }
      }
      const t = hits / 4;
      const r = Math.round(0x34 * (1 - t) + 0xf5 * t);
      const g = Math.round(0x57 * (1 - t) + 0xf3 * t);
      const b = Math.round(0x47 * (1 - t) + 0xec * t);
      const off = y * (n * 3 + 1) + 1 + x * 3;
      data[off] = r;
      data[off + 1] = g;
      data[off + 2] = b;
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
