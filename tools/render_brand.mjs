// Rasterises brand/svg/* to brand/png/* and composes review sheets.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const svgDir = path.join(root, 'brand', 'svg');
const pngDir = path.join(root, 'brand', 'png');
fs.mkdirSync(pngDir, { recursive: true });
const only = process.argv[2];
for (const f of fs.readdirSync(svgDir).filter((x) => x.endsWith('.svg') && (!only || x.includes(only)))) {
  const svg = fs.readFileSync(path.join(svgDir, f));
  const meta = await sharp(svg).metadata();
  const scale = f.includes('symbol') ? 1200 / meta.width : 2000 / meta.width;
  await sharp(svg, { density: 72 * scale }).png().toFile(path.join(pngDir, f.replace('.svg', '.png')));
}
console.log('rendered');
