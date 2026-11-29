import { deflateSync } from 'node:zlib';
import { writeFile } from 'node:fs/promises';

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let value = n;
  for (let bit = 0; bit < 8; bit += 1) {
    value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  }
  crcTable[n] = value >>> 0;
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const name = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, checksum]);
}

function png(size) {
  const pixels = Buffer.alloc(size * size * 4);
  const circle = (x, y, cx, cy, radius) => (x - cx) ** 2 + (y - cy) ** 2 <= radius ** 2;
  const roundedRect = (x, y, radius) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return false;
    const cx = x < radius ? radius : x >= size - radius ? size - radius - 1 : x;
    const cy = y < radius ? radius : y >= size - radius ? size - radius - 1 : y;
    return (x - cx) ** 2 + (y - cy) ** 2 <= radius ** 2;
  };
  const scale = size / 512;
  const diamond = (x, y) => Math.abs(x - 256) + Math.abs(y - 256) <= 119;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const px = x / scale;
      const py = y / scale;
      let color = [0, 0, 0, 0];
      if (roundedRect(px, py, 112)) {
        const t = (px + py) / 1024;
        color = [Math.round(32 - 16 * t), Math.round(185 - 58 * t), Math.round(148 - 44 * t), 255];
        if (circle(px, py, 256, 256, 154)) color = [255, 255, 255, 255];
        if (circle(px, py, 256, 256, 130)) color = [184, 240, 212, 255];
        if (diamond(px, py)) color = [255, 205, 53, 255];
        if (diamond(px, py) && Math.abs(px - 256) + Math.abs(py - 256) > 108) {
          color = [255, 255, 255, 255];
        }
        if (diamond(px, py) && Math.abs(px - 256) + Math.abs(py - 256) <= 108) color = [255, 205, 53, 255];
      }
      const offset = (y * size + x) * 4;
      pixels[offset] = color[0];
      pixels[offset + 1] = color[1];
      pixels[offset + 2] = color[2];
      pixels[offset + 3] = color[3];
    }
  }

  const rows = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 4 + 1);
    rows[row] = 0;
    pixels.copy(rows, row + 1, y * size * 4, (y + 1) * size * 4);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(rows)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

for (const size of [180, 192, 512]) {
  await writeFile(new URL(`../public/app-icon-${size}.png`, import.meta.url), png(size));
}
