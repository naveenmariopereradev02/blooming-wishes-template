/**
 * optimize-photos.mjs
 * -------------------
 * Shrinks every photo in /public/memories so the page loads fast on mobile data.
 *   • max 1600px on the long edge
 *   • fixes phone-camera rotation (EXIF)
 *   • re-encodes as high-quality JPEG (~200-400 KB each)
 * HEIC photos from an iPhone are converted to .jpg (original is removed).
 *
 * Run with:  npm run optimize-photos
 */
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'public/memories');
const files = fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp|heic|heif)$/i.test(f));

for (const file of files) {
  const src = path.join(dir, file);
  const outName = file.replace(/\.(png|webp|heic|heif|jpeg)$/i, '.jpg');
  const out = path.join(dir, outName);
  try {
    const before = fs.statSync(src).size;
    let inputPath = src;
    let tmpJpg = null;
    if (/\.(heic|heif)$/i.test(file) && process.platform === 'darwin') {
      tmpJpg = path.join(os.tmpdir(), `${Date.now()}-${outName}`);
      execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '92', src, '--out', tmpJpg], { stdio: 'ignore' });
      inputPath = tmpJpg;
    }
    try {
      const buf = await sharp(inputPath)
        .rotate()
        .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 80, mozjpeg: true })
        .toBuffer();
      fs.writeFileSync(out, buf);
      if (out !== src) fs.unlinkSync(src);
      console.log(`✓ ${file} → ${outName}  ${(before / 1024).toFixed(0)}KB → ${(buf.length / 1024).toFixed(0)}KB`);
    } finally {
      if (tmpJpg) fs.rmSync(tmpJpg, { force: true });
    }
  } catch (err) {
    console.warn(`✗ ${file}: ${err.message} (convert it to JPG manually)`);
  }
}
