// Shrinks images to the size they are actually shown at and converts them to WebP.
// Run it whenever you add new images:  npm run optimize:images
// It only touches folders listed in RULES. Originals stay in git history.
import { readdir, readFile, writeFile, unlink, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve('src/assets/img');

// folder (relative to src/assets/img) -> max width in px (about 2x the size it is displayed at)
const RULES = [
  { dir: 'icon', maxWidth: 640 },
  { dir: 'best_seler_img', maxWidth: 640 },
  { dir: 'New_folder', maxWidth: 768 },
  { dir: '.', maxWidth: 1200, only: ['mekkah.png', 'herophoto.jpeg', 'herophoto2.jpeg', 'OIP.webp', 'product_background.webp'] },
  { dir: '.', maxWidth: 240, only: ['logo.png'] },
];

const INPUT = /\.(png|jpe?g|webp)$/i;
const kb = (n) => `${Math.round(n / 1024)}KB`;

let before = 0;
let after = 0;

for (const rule of RULES) {
  const folder = path.join(ROOT, rule.dir);
  const files = (await readdir(folder)).filter(
    (f) => INPUT.test(f) && (!rule.only || rule.only.includes(f)),
  );

  for (const file of files) {
    const src = path.join(folder, file);
    const out = src.replace(INPUT, '.webp');
    const input = await readFile(src); // read first so we can overwrite a .webp in place
    const size = (await stat(src)).size;

    const output = await sharp(input)
      .rotate()
      .resize({ width: rule.maxWidth, withoutEnlargement: true })
      .webp({ quality: 78, effort: 6 })
      .toBuffer();

    // Keep the original if it is already smaller (rare)
    if (output.length >= size && src === out) {
      console.log(`skip  ${path.relative(ROOT, src)} (already small: ${kb(size)})`);
      before += size;
      after += size;
      continue;
    }

    await writeFile(out, output);
    if (src !== out) await unlink(src);
    before += size;
    after += output.length;
    console.log(`${kb(size).padStart(7)} -> ${kb(output.length).padStart(6)}  ${path.relative(ROOT, out)}`);
  }
}

console.log(`\nTotal: ${kb(before)} -> ${kb(after)}`);
