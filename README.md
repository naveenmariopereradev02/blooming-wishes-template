# Blooming Wishes 🌸 — Birthday Surprise Template

An interactive, single-page animated birthday surprise & wishing template with a built-in **Wish Creator Studio**, **4 colour themes**, shareable encoded links (`?w=...`), and one-click `config.ts` export — built with **Vite + React + TypeScript + Tailwind CSS + Framer Motion + canvas-confetti**.

Zero backend or database required. Deploy free on **Netlify**, **Cloudflare Pages**, or **Vercel**.

---

## ✨ Experience Flow (8 Scenes)

0. **Envelope Link Preview** — Custom Open Graph & Twitter preview card (`"you got a mail!"` / `"open me!"`) with a wax-sealed envelope illustration and glossy heart favicon.
1. **Pull & Release (Cupid Bow & Heart)** — Interactive recurve bow and heart-tipped arrow aimed at a glowing 3D heart (drag to pull & aim via mouse or touch, elastic snap-back on short pulls, tap/keyboard auto-shot fallback). On impact, the heart swells and **blows up** into glossy mini-hearts, shockwaves, and confetti while starting optional background music.
2. **Birthday Splash** — Cinematic letterboxed gradient band, display serif *"Happy Birthday"*, animated two-stroke hand-drawn gold underline, and smooth timed cross-fade.
3. **Blooming Wishes Tree** — Self-drawing SVG tree whose trunk and branches sculpt a heart outline before blooming with 240+ glossy hearts while petals drift gently. Scroll unlocks automatically once blooming completes.
4. **Beautiful Memories** — Frosted glass photo gallery (auto-discovered from `/public/memories`, or previewed locally in the Wish Creator) with staggered scroll reveal and a fullscreen swipe/keyboard lightbox.
5. **Message Card** — Rounded letter card with heart badge, sequential fade-in wish lines, signature, and an *"Open your gift"* call-to-action pill.
6. **Gift Popup** — Accessible modal dialog (focus trap, `Esc` to close, close button) with a gently wiggling gift illustration, celebration badge, and *"Claim Wishes ♥"*.
7. **Celebration** — Multi-cannon heart & petal confetti burst; the modal fades away to reveal the breathing neon closing wish beneath the card.

---

## 🎨 Option A: Customize Live in Browser (No Coding Needed)

1. Open your deployed site (or run `npm run dev` locally) and click **`✨ Create Your Own`** in the top-left corner (or visit `/?create=1`).
2. Choose one of the **4 colour themes**:
   - **Rose Cream** *(warm cream & rose-red)*
   - **Sunset Peach** *(warm apricot & coral)*
   - **Lavender Dream** *(soft lilac & plum)*
   - **Sage & Gold** *(botanical mint & champagne gold)*
3. Edit the nickname, headlines, birthday letter lines, gift note, and closing neon wish — and optionally preview local photos.
4. Click **`Preview Wish →`** to watch it play from Scene 1, **`Copy Share Link`** to copy a zero-backend `?w=...` link ready for WhatsApp/Instagram, or **`Download config.ts`** to save your configuration for self-hosting with your own photos and song!

---

## 💻 Option B: Self-Host Your Own Personalized Version

Requires **Node.js 20+**.

### 1. Clone the `template` branch & run locally
```bash
git clone -b template --single-branch https://github.com/naveenmariopereradev02/blooming-wishes.git my-birthday-wish
cd my-birthday-wish
npm install
npm run dev
```
Open `http://localhost:5173`.

### 2. Edit [`src/config.ts`](src/config.ts)
Replace `src/config.ts` with the file you clicked **Download `config.ts`** for (or edit it directly). Set `showCreatorButton: false` if you want to hide the editor button on your private gift site.

### 3. Add Your Own Photos (`/public/memories`)
1. Delete the 6 starter placeholder files (`01-placeholder.jpg` … `06-placeholder.jpg`) inside `public/memories/`.
2. Drop in any number of photos (`.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`, or iPhone `.heic`).
3. Run the photo optimizer to auto-convert iPhone `.heic` photos (on macOS), fix EXIF rotation, and compress images for fast mobile loading:
   ```bash
   npm run optimize-photos
   ```

### 4. Add Background Music (Optional)
1. Place any `.mp3` track (1–4 MB recommended) at `public/music.mp3`.
2. It stays silent while aiming in Scene 1, swells in the exact moment the arrow strikes the heart, and loops gaplessly via the Web Audio API until the tab closes.

---

## 🌐 Deploy for Free (Netlify / Cloudflare Pages / Vercel)

- **Netlify** *(pre-configured in [`netlify.toml`](netlify.toml))*: Import your repo at [app.netlify.com](https://app.netlify.com) → Build command `npm run build`, Publish directory `dist`.
- **Cloudflare Pages**: Connect your repo at [dash.cloudflare.com](https://dash.cloudflare.com) → Build command `npm run build`, Output directory `dist`.
- **Vercel** *(pre-configured in [`vercel.json`](vercel.json))*: Import at [vercel.com/new](https://vercel.com/new) → Build command `npm run build`, Output directory `dist`.

> **WhatsApp / Instagram Link Preview:** `vite.config.ts` automatically detects `URL` (Netlify), `CF_PAGES_URL` (Cloudflare Pages), `VERCEL_PROJECT_PRODUCTION_URL` (Vercel), or `VITE_SITE_URL` so `og:image` receives the required absolute `https://.../og-envelope.png` URL at build time.

---

## 📁 Project Structure

```text
├── index.html                  # Open Graph / Twitter meta tags, Google Fonts, boot loader
├── netlify.toml                # Netlify build & static asset cache headers
├── vercel.json                 # Vercel build & static asset cache headers
├── vite.config.ts              # Auto-discovers /public/memories + injects absolute OG URLs
├── public/
│   ├── og-envelope.png         # 1200×630 wax-sealed envelope link preview card
│   ├── favicon.svg             # Glossy 3D heart favicon
│   ├── apple-touch-icon.png    # iOS home-screen icon
│   └── memories/               # Drop family/friend photos here (6 placeholders included)
├── scripts/
│   ├── generate-assets.mjs     # Regenerates OG card, favicons & placeholders (`npm run assets`)
│   └── optimize-photos.mjs     # Converts HEIC, rotates & compresses photos in /public/memories
└── src/
    ├── config.ts               # ★ Single editable defaults & theme file
    ├── index.css               # 4-theme CSS variables, glassmorphism, neon & SVG motion
    ├── App.tsx                 # Scene progression, scroll lock, studio wiring
    ├── lib/
    │   ├── wish.tsx            # Runtime WishProvider, `?w=` URL codec & `config.ts` exporter
    │   ├── music.tsx           # Web Audio API gapless looping audio controller
    │   ├── confetti.ts         # Custom SVG heart & petal confetti cannons
    │   └── hooks.ts            # Focus trap, scroll lock, deterministic PRNG
    └── components/
        ├── WishCreator.tsx     # Interactive theme, text, photo preview & link studio
        ├── PullRelease.tsx     # Scene 1: Cupid bow & arrow + heart blow-up
        ├── Splash.tsx          # Scene 2: Letterboxed Happy Birthday splash
        ├── TreeScene.tsx       # Scene 3: Responsive tree layout + glass greeting card
        ├── BloomTree.tsx       # Scene 3: Self-drawing heart-shaped SVG tree & blooms
        ├── Petals.tsx          # GPU-accelerated drifting background petals
        ├── Memories.tsx        # Scene 4: Frosted-glass photo grid
        ├── Lightbox.tsx        # Scene 4: Swipe & keyboard fullscreen lightbox
        ├── MessageCard.tsx     # Scenes 5 & 7: Letter card, gift CTA, neon closing wish
        ├── GiftModal.tsx       # Scene 6: Accessible wiggling gift modal
        ├── GlossyHeart.tsx     # Shared 3D radial-gradient SVG heart symbols
        ├── Controls.tsx        # Floating "Create Your Own" pill + audio mute button
        └── Icons.tsx           # Lightweight inline SVG UI icons
```

---

## 📄 Copyright & License

**Copyright © 2026 Naveen Mario Perera. All Rights Reserved.**

See [`LICENSE`](LICENSE) for details.
