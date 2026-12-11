/**
 * wish.tsx – runtime wish customization, shareable `?w=` URL codec, and `config.ts` exporter.
 * • Lets anyone customize themes, names, and birthday messages live in the browser.
 * • Encodes overrides into a compact UTF-8 base64url `?w=...` parameter so links
 *   can be shared directly via WhatsApp / Instagram without any backend!
 * • Generates a clean `config.ts` download for self-hosting with custom photos & MP3.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { config, type ThemeId } from '../config';

export interface PreviewPhoto {
  src: string;
  alt: string;
}

export interface WishData {
  theme: ThemeId;
  callName: string;
  splashSubtitle: string;
  treeScript: string;
  memoriesTitle: string;
  messageTitle: string;
  messageLines: string[];
  signature: string;
  giftTitle: string;
  giftText: string;
  giftBadge: string;
  finalLine: string;
  /** Session-only local object URLs selected in the Wish Creator (not encoded into URL). */
  previewPhotos: PreviewPhoto[];
}

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  cream: string;
  rose: string;
  gold: string;
  wine: string;
}

export const THEME_META: ThemeMeta[] = [
  { id: 'rose', name: 'Rose Cream', cream: '#fff4ea', rose: '#d94452', gold: '#f2c14e', wine: '#7a1f2b' },
  { id: 'sunset', name: 'Sunset Peach', cream: '#fff6eb', rose: '#d95d39', gold: '#eab308', wine: '#7c2d12' },
  { id: 'lavender', name: 'Lavender Dream', cream: '#faf5ff', rose: '#9333ea', gold: '#e9b949', wine: '#4c1d57' },
  { id: 'emerald', name: 'Sage & Gold', cream: '#f3faf6', rose: '#1f7a5c', gold: '#d9a441', wine: '#144535' },
];

const VALID_THEMES = new Set<ThemeId>(['rose', 'sunset', 'lavender', 'emerald']);

export const DEFAULT_WISH: WishData = {
  theme: config.theme,
  callName: config.callName,
  splashSubtitle: config.content.splashSubtitle,
  treeScript: config.content.treeScript,
  memoriesTitle: config.content.memoriesTitle,
  messageTitle: config.content.messageTitle,
  messageLines: [...config.content.messageLines],
  signature: config.content.signature,
  giftTitle: config.content.giftTitle,
  giftText: config.content.giftText,
  giftBadge: config.content.giftBadge,
  finalLine: config.content.finalLine,
  previewPhotos: [],
};

// Compact wire keys keep shared URLs short and clean
interface CompactPayload {
  t?: ThemeId;
  c?: string;
  ss?: string;
  ts?: string;
  mt?: string;
  mti?: string;
  ml?: string[];
  sg?: string;
  gt?: string;
  gx?: string;
  gb?: string;
  fl?: string;
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64: string): string {
  const norm = b64.replace(/-/g, '+').replace(/_/g, '/');
  const pad = norm.length % 4 ? '='.repeat(4 - (norm.length % 4)) : '';
  const bin = atob(norm + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function decodeWishFromSearch(search: string): { wish: WishData; isShared: boolean } {
  try {
    const raw = new URLSearchParams(search).get('w');
    if (!raw) return { wish: DEFAULT_WISH, isShared: false };
    const p = JSON.parse(fromBase64Url(raw)) as CompactPayload;
    if (!p || typeof p !== 'object') return { wish: DEFAULT_WISH, isShared: false };

    const safeStr = (v: unknown, fb: string) => (typeof v === 'string' && v.trim() ? v : fb);
    const safeLines =
      Array.isArray(p.ml) && p.ml.some((l) => typeof l === 'string' && l.trim())
        ? p.ml.filter((l): l is string => typeof l === 'string' && l.trim().length > 0).slice(0, 12)
        : DEFAULT_WISH.messageLines;

    return {
      isShared: true,
      wish: {
        theme: p.t && VALID_THEMES.has(p.t) ? p.t : DEFAULT_WISH.theme,
        callName: safeStr(p.c, DEFAULT_WISH.callName),
        splashSubtitle: safeStr(p.ss, DEFAULT_WISH.splashSubtitle),
        treeScript: safeStr(p.ts, DEFAULT_WISH.treeScript),
        memoriesTitle: safeStr(p.mt, DEFAULT_WISH.memoriesTitle),
        messageTitle: safeStr(p.mti, DEFAULT_WISH.messageTitle),
        messageLines: safeLines,
        signature: safeStr(p.sg, DEFAULT_WISH.signature),
        giftTitle: safeStr(p.gt, DEFAULT_WISH.giftTitle),
        giftText: safeStr(p.gx, DEFAULT_WISH.giftText),
        giftBadge: safeStr(p.gb, DEFAULT_WISH.giftBadge),
        finalLine: safeStr(p.fl, DEFAULT_WISH.finalLine),
        previewPhotos: [],
      },
    };
  } catch {
    return { wish: DEFAULT_WISH, isShared: false };
  }
}

/** Encodes only fields changed from defaults into a shareable `?w=` URL. */
export function encodeWishToUrl(wish: WishData): string {
  const payload: CompactPayload = {};
  if (wish.theme !== DEFAULT_WISH.theme) payload.t = wish.theme;
  if (wish.callName !== DEFAULT_WISH.callName) payload.c = wish.callName;
  if (wish.splashSubtitle !== DEFAULT_WISH.splashSubtitle) payload.ss = wish.splashSubtitle;
  if (wish.treeScript !== DEFAULT_WISH.treeScript) payload.ts = wish.treeScript;
  if (wish.memoriesTitle !== DEFAULT_WISH.memoriesTitle) payload.mt = wish.memoriesTitle;
  if (wish.messageTitle !== DEFAULT_WISH.messageTitle) payload.mti = wish.messageTitle;
  if (JSON.stringify(wish.messageLines) !== JSON.stringify(DEFAULT_WISH.messageLines)) {
    payload.ml = wish.messageLines;
  }
  if (wish.signature !== DEFAULT_WISH.signature) payload.sg = wish.signature;
  if (wish.giftTitle !== DEFAULT_WISH.giftTitle) payload.gt = wish.giftTitle;
  if (wish.giftText !== DEFAULT_WISH.giftText) payload.gx = wish.giftText;
  if (wish.giftBadge !== DEFAULT_WISH.giftBadge) payload.gb = wish.giftBadge;
  if (wish.finalLine !== DEFAULT_WISH.finalLine) payload.fl = wish.finalLine;

  const base = `${window.location.origin}${window.location.pathname}`;
  if (Object.keys(payload).length === 0) return base;
  return `${base}?w=${toBase64Url(JSON.stringify(payload))}`;
}

/** Exports a ready-to-save `src/config.ts` file matching the user's studio edits. */
export function generateConfigTs(wish: WishData): string {
  const q = (s: string) => JSON.stringify(s);
  const linesBlock = wish.messageLines.map((l) => `      ${q(l)},`).join('\n');

  return `/**
 * src/config.ts — Generated from Blooming Wishes Studio
 * Drop your photos in /public/memories and optional audio at /public/music.mp3
 */

export type ThemeId = 'rose' | 'sunset' | 'lavender' | 'emerald';

export const config = {
  theme: ${q(wish.theme)} as ThemeId,
  showCreatorButton: false,

  recipientName: ${q(wish.callName)},
  callName: ${q(wish.callName)},
  age: ${config.age},
  year: ${config.year},
  senders: ${q(wish.signature)},

  music: {
    enabled: ${config.music.enabled},
    src: ${q(config.music.src)},
    volume: ${config.music.volume},
  },

  photos: {
    order: [] as string[],
    captions: {} as Record<string, string>,
  },

  splashDuration: ${config.splashDuration},

  content: {
    pullTitle: ${q(config.content.pullTitle)},
    pullHint: ${q(config.content.pullHint)},
    pullTapHint: ${q(config.content.pullTapHint)},

    splashKicker: ${q(config.content.splashKicker)},
    splashTitleTop: ${q(config.content.splashTitleTop)},
    splashTitleBottom: ${q(config.content.splashTitleBottom)},
    splashSubtitle: ${q(wish.splashSubtitle)},

    treeTitle: ${q(config.content.treeTitle)},
    treeKicker: ${q(config.content.treeKicker)},
    treeScript: ${q(wish.treeScript)},
    treeSubline: ${q(config.content.treeSubline)},
    scrollPill: ${q(config.content.scrollPill)},

    memoriesTitle: ${q(wish.memoriesTitle)},
    photoWord: ${q(config.content.photoWord)},
    photosWord: ${q(config.content.photosWord)},

    messageBadge: ${q(config.content.messageBadge)},
    messageTitle: ${q(wish.messageTitle)},
    messageLines: [
${linesBlock}
    ],
    signature: ${q(wish.signature)},
    giftCta: ${q(config.content.giftCta)},

    giftTitle: ${q(wish.giftTitle)},
    giftText: ${q(wish.giftText)},
    giftBadge: ${q(wish.giftBadge)},
    giftButton: ${q(config.content.giftButton)},

    finalLine: ${q(wish.finalLine)},
  },
};

export type Config = typeof config;
`;
}

interface WishCtx {
  wish: WishData;
  isSharedLink: boolean;
  updateWish: (patch: Partial<WishData>) => void;
  setPreviewFiles: (files: FileList | null) => void;
  clearPreviewPhotos: () => void;
  resetWish: () => void;
}

const Ctx = createContext<WishCtx | null>(null);

export function WishProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(
    () => (typeof window !== 'undefined' ? decodeWishFromSearch(window.location.search) : { wish: DEFAULT_WISH, isShared: false }),
    [],
  );

  const [wish, setWish] = useState<WishData>(initial.wish);
  const [isSharedLink, setIsSharedLink] = useState<boolean>(initial.isShared);
  const objectUrlsRef = useRef<string[]>([]);

  // Apply active theme to <html> immediately on change
  useEffect(() => {
    if (wish.theme === 'rose') {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = wish.theme;
    }
  }, [wish.theme]);

  // Revoke any object URLs created for local photo preview on unmount
  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const updateWish = useCallback((patch: Partial<WishData>) => {
    setWish((prev) => ({ ...prev, ...patch }));
  }, []);

  const setPreviewFiles = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return;
    objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    const urls: string[] = [];
    const next: PreviewPhoto[] = Array.from(files)
      .filter((f) => f.type.startsWith('image/'))
      .map((f, i) => {
        const src = URL.createObjectURL(f);
        urls.push(src);
        return { src, alt: f.name.replace(/\.[^.]+$/, '') || `Preview photo ${i + 1}` };
      });
    objectUrlsRef.current = urls;
    setWish((prev) => ({ ...prev, previewPhotos: next }));
  }, []);

  const clearPreviewPhotos = useCallback(() => {
    objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    objectUrlsRef.current = [];
    setWish((prev) => ({ ...prev, previewPhotos: [] }));
  }, []);

  const resetWish = useCallback(() => {
    objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    objectUrlsRef.current = [];
    setWish(DEFAULT_WISH);
    setIsSharedLink(false);
    if (typeof window !== 'undefined' && window.location.search.includes('w=')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('w');
      window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    }
  }, []);

  return (
    <Ctx.Provider value={{ wish, isSharedLink, updateWish, setPreviewFiles, clearPreviewPhotos, resetWish }}>
      {children}
    </Ctx.Provider>
  );
}

export function useWish() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useWish must be used inside <WishProvider>');
  return ctx;
}
