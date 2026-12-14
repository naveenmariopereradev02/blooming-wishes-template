# Blooming Wishes 🌸 — Interactive Wish & Greeting Template

An interactive, mobile-first animated greeting template with **6 occasion presets**, **4 languages** (`English`, `සිංහල`, `தமிழ்`, `हिन्दी`), **4 colour themes**, a **live split-view Wish Creator Studio**, **4 original looping music tracks**, **optional scheduled countdown unlocks**, and shareable compressed `?w=...` links — built with **Vite + React + TypeScript + Tailwind CSS + Framer Motion + canvas-confetti**.

**Zero backend or database required.** Host free on **Cloudflare Workers / Pages**, **Netlify**, or **Vercel**.

---

## 🌐 Try It Live (No Coding Needed)

- **Live Demo:** https://blooming-wishes-template.naveenmarioperera04.workers.dev
- **Open Wish Creator Studio Directly:** https://blooming-wishes-template.naveenmarioperera04.workers.dev/?create=1

> Click **`✨ Create Your Own`** at the top-left of the live site, customize everything with instant phone preview, and click **`Copy Share Link`** to send your personalized wish on WhatsApp or Instagram in under a minute!

---

## 👋 Quick Start for New Users (Create & Share in 1 Minute)

1. **Open the Studio** at [https://blooming-wishes-template.naveenmarioperera04.workers.dev/?create=1](https://blooming-wishes-template.naveenmarioperera04.workers.dev/?create=1) (or run `npm run dev` locally and click **`✨ Create Your Own`**).
2. **Pick an Occasion Preset** — updates the Scene 1 bow target, impact burst, Scene 3 centerpiece, confetti palette, default song, and starter message:
   - 🎂 **Birthday** — Glossy strawberry cupcake target + 2-tier strawberry birthday cake with flickering candles
   - 💐 **Mother's Day** — Glossy 3D rose heart target + self-drawing blooming Heart Tree
   - 🎄 **Christmas** — Festive bauble target + light-green layered Christmas tree with 27 blinking bulbs & gifts
   - 🎓 **Graduation** — Emerald mortarboard cap target + swinging-tassel cap, diploma & laurel wreath
   - 💍 **Anniversary** — Diamond solitaire ring target + intertwined gold & rose-gold wedding rings
   - 💘 **Valentine's** — Velvet rose bouquet with satin crimson bow & floating glossy hearts
3. **Choose a Language & Theme:**
   - **Languages:** `English`, `සිංහල` (Sinhala), `தமிழ்` (Tamil), `हिन्दी` (Hindi) — bundled with Noto Serif fonts.
   - **Colour Themes:** **Rose Cream**, **Sunset Peach**, **Lavender Dream**, and **Sage & Gold**.
4. **Edit Your Letter with Live Phone Preview:**
   - Desktop shows a side-by-side form + live phone bezel (`150 ms` debounce); mobile uses **Edit / Live Preview** tabs with **Tree & Letter**, **Splash**, and **Bow** stage pills.
5. **Pick Background Music *(Optional · Loops)*:**
   - Choose from 4 original CC0 looping tracks (`public/music/CREDITS.md`) included inside your share link: **🎠 Music Box Lullaby**, **🎹 Warm Piano**, **🔔 Jingle Bells**, **✨ Golden Harp**, or **🔇 No Music (Silent)**.
   - You can also test a local `.mp3` upload on your device *(local preview only; not embedded in `?w=` links)*.
6. **Add Photos or Skip *(Optional)*:**
   - Tick **Skip photos (hide Memories gallery)** for a text-only wish, preview local photos on-device, or enable shared links with up to 6 WebP-compressed photos via optional Cloudinary env vars (`VITE_CLOUDINARY_*`).
7. **Set a Scheduled Unlock *(Optional)*:**
   - Lock your wish behind a timezone-aware live countdown (`Days / Hours / Mins / Secs`) until a chosen date/time, with a Studio **Preview anyway** bypass *(client-side soft lock for surprise timing)*.
8. **Copy Link & Manage in `💌 My Created`:**
   - Your edits **auto-save privately as Drafts** in your browser every `500 ms` — even if you close the tab before sharing!
   - Open **`💌 My Created`** (under `✨ Create Your Own`) anytime to **Continue Editing** drafts or **Edit / Copy Link / Delete** shared wishes.
   - Recipients opening your `?w=...` link will **not** see your Studio buttons, keeping the gift personal.

> **Tip to edit a link after sending:** Append `&create=1` to any `?w=...` link (e.g. `...?w=YOUR_CODE&create=1`) to re-open it pre-filled in Studio, tweak it, and copy the updated link.

---

## ✨ Experience Flow (8 Scenes)

0. **Envelope Link Preview** — Custom Open Graph & Twitter card (`"you got a mail!"` / `"open me!"`) with wax-sealed envelope art and heart favicon.
1. **Pull & Release (Bow & Target)** — Interactive recurve bow & arrow aimed at an occasion-matched target (`TargetIcon`); drag & release (mouse/touch) or tap/press `Enter` to shoot, triggering custom occasion burst shards, confetti, and optional looping music.
2. **Celebration Splash** — Letterboxed gradient band with high-contrast display serif heading and animated two-stroke gold underline.
3. **Interactive Centerpiece** — Swaps automatically per occasion (Birthday Cake, Heart Tree, Blinking Christmas Tree, Graduation Cap, Anniversary Rings, or Valentine's Bouquet) alongside a frosted greeting card and `"scroll for memories"` pill.
4. **Beautiful Memories** — Responsive frosted-glass photo grid with swipe/keyboard fullscreen lightbox (auto-hidden when skipped or empty).
5. **Message Card** — Line-by-line fade-in letter, signature, and `"Open your gift"` button.
6. **Gift Popup** — Focus-trapped modal (`Esc` to close) with wiggling gift art, occasion badge, and `"Claim Wishes ♥"`.
7. **Celebration** — Multi-cannon confetti burst, drifting petals, neon closing line, and optional recipient `"Create a wish like this"` CTA.

---

## 💻 Self-Host Your Own Personalized Version

Requires **Node.js 20+**.

### 1. Clone & run locally
```bash
git clone https://github.com/naveenmariopereradev02/blooming-wishes-template.git my-blooming-wish
cd my-blooming-wish
npm install
npm run dev
```
Open `http://localhost:5173`.

### 2. Edit [`src/config.ts`](src/config.ts)
Replace [`src/config.ts`](src/config.ts) with the file exported via **Download `config.ts`** in the Studio (or edit it directly). Set `showCreatorButton: false` if you want to hide the Studio buttons on a private gift site.

### 3. Add Your Own Photos (`/public/memories`)
1. Delete the 6 starter placeholders (`01-placeholder.jpg` … `06-placeholder.jpg`) inside `public/memories/`.
2. Drop in any number of photos (`.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`, or iPhone `.heic`).
3. Optimize them for mobile loading:
   ```bash
   npm run optimize-photos
   ```

### 4. Custom Background Music (Optional)
- Place any `.mp3` track at `public/music.mp3` (starts cleanly on impact and loops infinitely via Web Audio API), **or** keep using the 4 bundled CC0 `.m4a` tracks in `public/music/`.

---

## 🌐 Deploy for Free

- **Cloudflare Workers / Pages** (`dist/`):
  - **Workers Git Integration:** Build command `npm run build` · Deploy command `npx wrangler deploy --name=your-app-name --assets=./dist --compatibility-date=2025-12-01`
  - **Cloudflare Pages:** Build command `npm run build` · Output directory `dist`
- **Netlify** *(pre-configured in [`netlify.toml`](netlify.toml))*: Import at [app.netlify.com](https://app.netlify.com) → Build command `npm run build`, Publish directory `dist`.
- **Vercel** *(pre-configured in [`vercel.json`](vercel.json))*: Import at [vercel.com/new](https://vercel.com/new) → Build command `npm run build`, Output directory `dist`.

### Optional Environment Variables
| Variable | Purpose |
| --- | --- |
| `VITE_SITE_URL` | Sets the absolute `https://` URL for WhatsApp / Instagram Open Graph envelope previews (`og:image`) |
| `VITE_CLOUDINARY_CLOUD_NAME` | Enables client-compressed photo uploads inside `?w=` shared links (max 6 WebP photos) |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Unsigned Cloudinary upload preset paired with `VITE_CLOUDINARY_CLOUD_NAME` |

*(When Cloudinary env vars are omitted, the Studio stays cleanly in local-only preview mode with an inline notice.)*

---

## 📁 Project Structure

```text
├── index.html                  # Open Graph / Twitter meta tags, Google + Noto fonts, boot loader
├── netlify.toml                # Netlify build & static cache headers
├── vercel.json                 # Vercel build & static cache headers
├── vite.config.ts              # Auto-discovers /public/memories + injects absolute OG URLs
├── public/
│   ├── og-envelope.png         # 1200×630 wax-sealed envelope link preview card
│   ├── favicon.svg             # Glossy 3D heart favicon
│   ├── apple-touch-icon.png    # iOS home-screen icon
│   ├── music/                  # 4 bundled CC0 looping `.m4a` tracks + CREDITS.md
│   └── memories/               # Starter photos (auto-listed; replace for self-hosting)
├── scripts/
│   ├── generate-assets.mjs     # Regenerates OG card, favicons & placeholders (`npm run assets`)
│   ├── generate-music.mjs      # Regenerates the 4 bundled CC0 `.m4a` tracks (`npm run music`)
│   └── optimize-photos.mjs     # Converts HEIC, rotates & compresses /public/memories photos
└── src/
    ├── config.ts               # ★ Single editable defaults file for self-hosting
    ├── index.css               # 4-theme CSS tokens, glassmorphism, SVG & neon animations
    ├── main.tsx                # WishProvider + MusicProvider mount & loader fade-out
    ├── App.tsx                 # Top-level WishView, WishCreator, and SavedWishesModal wiring
    ├── types/wish.ts           # WishConfig (v2), OccasionId, LangCode, MusicTrackId types
    ├── services/upload.ts      # Feature-flagged UploadService + Cloudinary XHR client
    ├── lib/
    │   ├── codec.ts            # lz-string `?w=` encoder/decoder, v1→v2 migrator & validator
    │   ├── presets.ts          # 6 occasion presets (centerpiece, palette, default track)
    │   ├── i18n.ts             # en, si, ta, hi UI strings and localized preset copy
    │   ├── tracks.ts           # Bundled music catalog & allowlist resolver
    │   ├── music.tsx           # Web Audio gapless loop engine + track caching + MP3 preview
    │   ├── schedule.ts         # Native Intl timezone UTC converter & countdown helpers
    │   ├── image.ts            # Client-side canvas → WebP compressor (max 1000 px, q=0.8)
    │   ├── savedWishes.ts      # Private localStorage store for auto-saved Drafts & Shared wishes
    │   ├── flags.ts            # Env-driven Cloudinary / Supabase feature flags
    │   ├── wish.tsx            # WishProvider, WishOverrideProvider & config.ts exporter
    │   ├── confetti.ts         # Custom SVG shape confetti cannons
    │   └── hooks.ts            # Focus trap, scroll lock, debounce & seeded PRNG
    └── components/
        ├── WishView.tsx        # Reusable 8-scene renderer shared by full page & phone preview
        ├── WishCreator.tsx     # Live split-view Studio with 150ms preview & 500ms draft auto-save
        ├── SavedWishesModal.tsx# "My Created" drawer for Drafts & Shared wishes
        ├── CountdownLock.tsx   # Scheduled unlock countdown screen
        ├── SchedulePicker.tsx  # Datetime + IANA timezone selector & "Preview anyway" bypass
        ├── PhotoUploader.tsx   # WebP photo uploader with progress, retry & local-only notice
        ├── MusicPicker.tsx     # 4 bundled tracks, silent toggle & local MP3 uploader
        ├── PullRelease.tsx     # Scene 1: Bow & arrow + occasion burst transitions
        ├── TargetIcon.tsx      # Occasion-matched Scene 1 targets & custom burst shards
        ├── Splash.tsx          # Scene 2: Letterboxed celebration splash
        ├── TreeScene.tsx       # Scene 3: Occasion centerpiece switcher + greeting card
        ├── BloomTree.tsx       # Mother's Day blooming Heart Tree
        ├── BirthdayCake.tsx    # Birthday strawberry two-tier cake with flickering candles
        ├── ChristmasTree.tsx   # Christmas light-green tree with blinking bulbs & gifts
        ├── OccasionCenterpieces.tsx # Graduation cap, Anniversary rings & Valentine's bouquet
        ├── Petals.tsx          # Drifting background petals & hearts
        ├── Memories.tsx        # Scene 4: Frosted-glass photo grid
        ├── Lightbox.tsx        # Scene 4: Swipe & keyboard fullscreen lightbox
        ├── MessageCard.tsx     # Scenes 5 & 7: Letter card, gift CTA & neon closing wish
        ├── GiftModal.tsx       # Scene 6: Accessible gift modal
        ├── GlossyHeart.tsx     # Shared 3D SVG heart symbol definitions
        ├── Controls.tsx        # Floating "Create Your Own", "My Created" & sound toggle
        └── Icons.tsx           # Inline SVG UI icons
```

---

## 📄 Copyright & License

**Copyright © 2026 Naveen Mario Perera. All Rights Reserved.**

See [`LICENSE`](LICENSE) for details.
