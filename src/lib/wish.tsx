/**
 * wish.tsx – runtime wish customization, shareable `?w=` URL codec, and `config.ts` exporter.
 * • Lets anyone customize themes, names, and birthday messages live in the browser.
 * • Encodes overrides into a compact UTF-8 base64url `?w=...` parameter so links
 *   can be shared directly via WhatsApp / Instagram without any backend!
 * • Generates a clean `config.ts` download for self-hosting with custom photos & MP3.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { config, type ThemeId } from '../config';
import type { PreviewPhoto, WishConfig } from '../types/wish';
import { decodeWishPayload, encodeWishPayload } from './codec';
import { MAX_UPLOAD_PHOTOS } from './image';
import { getTrack } from './tracks';

export type WishData = WishConfig;
export type { PreviewPhoto };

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

export const DEFAULT_WISH: WishData = {
  v: 2,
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

/** Encodes changed fields as `{ v: 2, ... }` compressed with lz-string. */
export function encodeWishToUrl(wish: WishData): string {
  const encoded = encodeWishPayload(wish, DEFAULT_WISH);
  const base = `${window.location.origin}${window.location.pathname}`;
  return encoded ? `${base}?w=${encoded}` : base;
}

/** Exports a ready-to-save `src/config.ts` file matching the user's studio edits. */
export function generateConfigTs(wish: WishData): string {
  const q = (s: string) => JSON.stringify(s);
  const linesBlock = wish.messageLines.map((l) => `      ${q(l)},`).join('\n');
  const track = getTrack(wish.musicTrackId);
  const musicEnabled = wish.musicTrackId === 'none' ? false : track ? true : config.music.enabled;
  const musicSrc = track?.src ?? config.music.src;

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
    enabled: ${musicEnabled},
    src: ${q(musicSrc)},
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
    () =>
      typeof window !== 'undefined'
        ? decodeWishPayload(window.location.search, DEFAULT_WISH)
        : { wish: DEFAULT_WISH, isShared: false },
    [],
  );

  const [wish, setWish] = useState<WishData>(initial.wish);
  const [isSharedLink, setIsSharedLink] = useState<boolean>(initial.isShared);
  const objectUrlsRef = useRef<string[]>([]);

  // Apply active theme and language to <html> immediately on change
  useEffect(() => {
    if (wish.theme === 'rose') {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = wish.theme;
    }
    document.documentElement.lang = wish.lang ?? 'en';
  }, [wish.theme, wish.lang]);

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
      .slice(0, MAX_UPLOAD_PHOTOS)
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

/** Supplies a read-only WishData override (e.g. debounced Studio live preview) to reused scene components. */
export function WishOverrideProvider({
  wish,
  isSharedLink = false,
  children,
}: {
  wish: WishData;
  isSharedLink?: boolean;
  children: ReactNode;
}) {
  const value = useMemo<WishCtx>(
    () => ({
      wish,
      isSharedLink,
      updateWish: () => {},
      setPreviewFiles: () => {},
      clearPreviewPhotos: () => {},
      resetWish: () => {},
    }),
    [wish, isSharedLink],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
