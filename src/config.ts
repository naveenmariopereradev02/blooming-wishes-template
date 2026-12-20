/**
 * ╔══════════════════════════════════════════════════════════════════════╗
 * ║  config.ts — THE ONLY FILE YOU NEED TO EDIT FOR SELF-HOSTING         ║
 * ║                                                                      ║
 * ║  • Change any text or theme below and save – the site updates live.  ║
 * ║  • Or click "Create Your Own" on the website to customize visually   ║
 * ║    and share an instant ?w= link!                                    ║
 * ║  • Photos: drop .jpg/.png/.webp/.heic files into /public/memories.   ║
 * ║  • Music: put an mp3 at /public/music.mp3 (or change `music.src`).   ║
 * ╚══════════════════════════════════════════════════════════════════════╝
 */

export type ThemeId = 'rose' | 'sunset' | 'lavender' | 'emerald';

export const config = {
  // ── Visual theme ('rose' | 'sunset' | 'lavender' | 'emerald') ────────
  theme: 'rose' as ThemeId,

  // ── Show the floating "Create Your Own" editor button ────────────────
  showCreatorButton: true,

  // ── Creator / Brand credit shown at the end of every card ────────────
  brand: {
    enabled: true,
    name: 'NP Dev',
    url: 'https://naveenmariopereradev02.github.io/',
    logo: '/np-logo.svg',
  },

  // ── The birthday star ────────────────────────────────────────────────
  recipientName: 'Alex Morgan',
  callName: 'Someone Special',
  age: 25,
  year: 2026,
  senders: 'Your Loving Family & Friends',

  // ── Background music (optional) ──────────────────────────────────────
  // Put any .mp3 file inside /public/music.mp3 (or change `src` below).
  // Starts automatically the instant the arrow hits the heart and loops
  // continuously until the browser tab/window is closed.
  music: {
    enabled: true,
    src: '/music/music-box.m4a',
    volume: 0.5,
  },

  // ── Photos ───────────────────────────────────────────────────────────
  // Every image inside /public/memories is auto-discovered at build time
  // (sorted by filename: 01.jpg, 02.jpg …).
  photos: {
    /** Leave empty for auto-listing, or list filenames to choose order. */
    order: [] as string[],
    /** Optional alt text / captions keyed by filename. */
    captions: {
      // '01.jpg': 'Unforgettable summer trip, 2024',
    } as Record<string, string>,
  },

  // ── Timing (milliseconds) ────────────────────────────────────────────
  splashDuration: 4200,

  // ── All on-screen text (English) ─────────────────────────────────────
  content: {
    pullTitle: 'a little something, for you',
    pullHint: 'Pull & Release',
    pullTapHint: 'drag the bow to aim & open your surprise — or tap to shoot',

    splashKicker: 'make a wish...',
    splashTitleTop: 'Happy',
    splashTitleBottom: 'Birthday',
    splashSubtitle: 'to someone truly wonderful',

    treeTitle: 'Blooming Wishes',
    treeKicker: 'and... make it count',
    treeScript: 'Happy Birthday, Friend',
    treeSubline: "here's to a year that blooms",
    scrollPill: 'scroll for memories',

    memoriesTitle: 'Beautiful Memories Together',
    photoWord: 'photo',
    photosWord: 'photos',

    messageBadge: 'A message for you',
    messageTitle: 'Happy 25th Birthday!',
    messageLines: [
      'Every year of your kindness, laughter, and warmth makes life brighter for everyone around you.',
      'All the little moments you shared so generously are treasures we carry in our hearts.',
      'Thank you for bringing joy, strength, and light into our lives every single day.',
      'May this new year bring you endless happiness, peace, and every dream you wish for.',
      "Here's to celebrating you today and always.",
    ],
    signature: 'With all our love — Your Family & Friends',
    giftCta: 'Open your gift',

    giftTitle: 'A Special Birthday Gift for You!',
    giftText: "You've always brought so much light into our lives. Today, it's all about you.",
    giftBadge: 'HAPPY BIRTHDAY 2026',
    giftButton: 'Claim Wishes ♥',

    finalLine: 'We love you. Always.',
  },
};

export type Config = typeof config;
