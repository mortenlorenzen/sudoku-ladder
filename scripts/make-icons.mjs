// Draws the app icons (PRD N2) as PNG files without dependencies: a 3x3 block
// whose filled cells form a staircase, the "ladder" of the three phases.
// The same drawing is written as icons/logo.svg for the page header.
// Run once after changing the design: node scripts/make-icons.mjs
import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const BG = [0x1f, 0x3a, 0x5f];
const CELL = [0xf4, 0xf6, 0xf8];
const STEP = [0xf2, 0xa5, 0x41];
// Row by row: 1 = a step of the staircase.
const STEPS = [
  [0, 0, 1],
  [0, 1, 1],
  [1, 1, 1],
];

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

export function iconPng(size) {
  const margin = Math.round(size * 0.16);
  const gap = Math.max(2, Math.round(size * 0.035));
  const cell = (size - 2 * margin - 2 * gap) / 3;
  const colorAt = (x, y) => {
    const fx = x - margin;
    const fy = y - margin;
    if (fx < 0 || fy < 0) return BG;
    const col = Math.floor(fx / (cell + gap));
    const row = Math.floor(fy / (cell + gap));
    if (col > 2 || row > 2) return BG;
    if (fx - col * (cell + gap) >= cell || fy - row * (cell + gap) >= cell) return BG;
    return STEPS[row][col] ? STEP : CELL;
  };
  const raw = Buffer.alloc(size * (size * 3 + 1));
  for (let y = 0; y < size; y++) {
    const row = y * (size * 3 + 1);
    raw[row] = 0; // filter: none
    for (let x = 0; x < size; x++) {
      const [r, g, b] = colorAt(x + 0.5, y + 0.5);
      raw.set([r, g, b], row + 1 + x * 3);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const hex = (rgb) => "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join("");

// The icon as SVG on a 100x100 grid with the same margin, gap and colours as
// the PNG, with rounded corners because it stands on the page, not on a home screen.
export function iconSvg() {
  const size = 100;
  const margin = 16;
  const gap = 3.5;
  const cell = (size - 2 * margin - 2 * gap) / 3;
  const r = (v) => Math.round(v * 100) / 100;
  const cells = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const x = r(margin + col * (cell + gap));
      const y = r(margin + row * (cell + gap));
      const fill = hex(STEPS[row][col] ? STEP : CELL);
      cells.push(`<rect x="${x}" y="${y}" width="${r(cell)}" height="${r(cell)}" rx="2" fill="${fill}"/>`);
    }
  }
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">`,
    `<rect width="${size}" height="${size}" rx="20" fill="${hex(BG)}"/>`,
    ...cells,
    "</svg>",
    "",
  ].join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const [name, size] of [
    ["apple-touch-icon.png", 180],
    ["icon-192.png", 192],
    ["icon-512.png", 512],
  ]) {
    writeFileSync(`icons/${name}`, iconPng(size));
    console.log(`icons/${name} (${size}x${size})`);
  }
  writeFileSync("icons/logo.svg", iconSvg());
  console.log("icons/logo.svg");
}
