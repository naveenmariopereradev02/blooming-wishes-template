/**
 * generate-assets.mjs
 * -------------------
 * One-off helper that builds the static assets in /public:
 *   • og-envelope.png       1200×630 link-preview card (from scripts/og-envelope-src.jpg)
 *   • favicon.svg           small glossy heart
 *   • apple-touch-icon.png  180×180 heart for iOS home screen
 *   • memories/01…06.jpg    soft placeholder photos (only created if the folder is empty)
 *
 * Run with:  npm run assets
 */
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(root, 'public');
const memDir = path.join(pub, 'memories');
fs.mkdirSync(memDir, { recursive: true });

const HEART_PATH =
  'M16 28.5S3 20.7 3 11.6C3 7.4 6.2 4.5 9.9 4.5c2.6 0 4.7 1.4 6.1 3.5 1.4-2.1 3.5-3.5 6.1-3.5 3.7 0 6.9 2.9 6.9 7.1 0 9.1-13 16.9-13 16.9z';

const heartSvg = (size, bg = 'none') => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${size}" height="${size}">
  <defs>
    <radialGradient id="g" cx="35%" cy="30%" r="75%">
      <stop offset="0" stop-color="#ffc2cc"/>
      <stop offset=".55" stop-color="#f2576f"/>
      <stop offset="1" stop-color="#c22d48"/>
    </radialGradient>
  </defs>
  ${bg !== 'none' ? `<rect width="32" height="32" rx="7" fill="${bg}"/>` : ''}
  <path fill="url(#g)" d="${HEART_PATH}"/>
  <ellipse cx="10.5" cy="10" rx="3.2" ry="2" fill="#fff" opacity=".55" transform="rotate(-35 10.5 10)"/>
</svg>`;

// 1 · Open Graph card ---------------------------------------------------------
const ogSrc = path.join(root, 'scripts/og-envelope-src.jpg');
if (fs.existsSync(ogSrc)) {
  await sharp(ogSrc)
    .resize(1200, 630, { fit: 'cover', position: 'centre' })
    .png({ compressionLevel: 9, palette: true, quality: 90 })
    .toFile(path.join(pub, 'og-envelope.png'));
  console.log('✓ og-envelope.png');
}

// 2 · Favicons ----------------------------------------------------------------
fs.writeFileSync(path.join(pub, 'favicon.svg'), heartSvg(32).trim());
await sharp(Buffer.from(heartSvg(180, '#FFF4EA')))
  .png()
  .toFile(path.join(pub, 'apple-touch-icon.png'));
console.log('✓ favicon.svg, apple-touch-icon.png');

// 3 · Placeholder memories ------------------------------------------------------
const existing = fs.readdirSync(memDir).filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f));
if (existing.length === 0) {
  const palettes = [
    ['#FDE2DC', '#F4A7B0'],
    ['#FFF1D6', '#F7C88B'],
    ['#F9DCE6', '#D98AA3'],
    ['#FFE9DD', '#F2A48C'],
    ['#F3E1EE', '#C79BC0'],
    ['#FFF4E3', '#EDB97A'],
  ];
  for (let i = 0; i < palettes.length; i++) {
    const [a, b] = palettes[i];
    const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/>
    </linearGradient>
    <radialGradient id="h" cx="35%" cy="30%" r="75%">
      <stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#ffffff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity=".45"/>
    </radialGradient>
  </defs>
  <rect width="1000" height="1000" fill="url(#bg)"/>
  <circle cx="820" cy="180" r="220" fill="#fff" opacity=".18"/>
  <circle cx="160" cy="860" r="260" fill="#fff" opacity=".14"/>
  <g transform="translate(340 300) scale(10)"><path d="${HEART_PATH}" fill="url(#h)"/></g>
  <text x="500" y="760" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="58" fill="#7a2e3a" opacity=".75">memory ${i + 1}</text>
  <text x="500" y="830" text-anchor="middle" font-family="Georgia, serif" font-size="30" fill="#7a2e3a" opacity=".5">replace me in /public/memories</text>
</svg>`;
    const name = `${String(i + 1).padStart(2, '0')}-placeholder.jpg`;
    await sharp(Buffer.from(svg)).jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(memDir, name));
    console.log('✓ memories/' + name);
  }
} else {
  console.log(`• memories/ already has ${existing.length} photo(s) – placeholders skipped`);
}
