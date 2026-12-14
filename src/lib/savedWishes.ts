/**
 * savedWishes.ts – private browser-local history of wishes created on this device.
 * Stores compact lz-string payloads (`?w=...`) in localStorage so users can revisit,
 * copy share links, or re-edit wishes without any backend or database.
 */
import { useCallback, useEffect, useState } from 'react';
import type { ThemeId } from '../config';
import type { LangCode, OccasionId, WishConfig } from '../types/wish';
import { encodeWishPayload } from './codec';

const STORAGE_KEY = 'blooming-wishes:saved:v1';
const CHANGE_EVENT = 'bw-saved-changed';
const MAX_SAVED = 25;

export type WishSaveStatus = 'draft' | 'shared';

export interface SavedWish {
  id: string;
  savedAt: number;
  status: WishSaveStatus;
  callName: string;
  treeScript: string;
  occasion: OccasionId;
  theme: ThemeId;
  lang: LangCode;
  encoded: string;
}

function normalizeItem(x: unknown): SavedWish | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>;
  if (
    typeof o.id !== 'string' ||
    typeof o.savedAt !== 'number' ||
    typeof o.callName !== 'string' ||
    typeof o.treeScript !== 'string' ||
    typeof o.encoded !== 'string'
  ) {
    return null;
  }
  const status: WishSaveStatus = o.status === 'draft' ? 'draft' : 'shared';
  return {
    id: o.id,
    savedAt: o.savedAt,
    status,
    callName: o.callName,
    treeScript: o.treeScript,
    occasion: (typeof o.occasion === 'string' ? o.occasion : 'birthday') as OccasionId,
    theme: (typeof o.theme === 'string' ? o.theme : 'rose') as ThemeId,
    lang: (typeof o.lang === 'string' ? o.lang : 'en') as LangCode,
    encoded: o.encoded,
  };
}

export function loadSavedWishes(): SavedWish[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalizeItem)
      .filter((item): item is SavedWish => Boolean(item))
      .sort((a, b) => b.savedAt - a.savedAt);
  } catch {
    return [];
  }
}

export function hasWishEdits(wish: WishConfig, defaults: WishConfig): boolean {
  return encodeWishPayload(wish, defaults).length > 0;
}

function persist(items: SavedWish[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_SAVED)));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    /* ignore quota / private-mode storage errors */
  }
}

export function getShareUrlFromEncoded(encoded: string): string {
  if (typeof window === 'undefined') return encoded ? `?w=${encoded}` : '';
  const base = `${window.location.origin}${window.location.pathname}`;
  return encoded ? `${base}?w=${encoded}` : base;
}

export interface SaveWishOptions {
  existingId?: string;
  status?: WishSaveStatus;
}

/** Saves or updates a created wish in localStorage and returns its ID. */
export function saveWishEntry(wish: WishConfig, defaults: WishConfig, options?: SaveWishOptions): string {
  const encoded = encodeWishPayload(wish, defaults);
  const items = loadSavedWishes();
  const existing = options?.existingId ? items.find((it) => it.id === options.existingId) : undefined;
  const id = options?.existingId || `w-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const status: WishSaveStatus =
    options?.status === 'shared' ? 'shared' : existing?.status === 'shared' ? 'shared' : (options?.status ?? 'draft');

  const entry: SavedWish = {
    id,
    savedAt: Date.now(),
    status,
    callName: (wish.callName || 'Someone Special').trim(),
    treeScript: (wish.treeScript || 'Blooming Wishes').trim(),
    occasion: wish.occasion ?? 'birthday',
    theme: wish.theme,
    lang: wish.lang ?? 'en',
    encoded,
  };
  const next = [entry, ...items.filter((it) => it.id !== id)].slice(0, MAX_SAVED);
  persist(next);
  return id;
}

export function deleteSavedWish(id: string) {
  const next = loadSavedWishes().filter((it) => it.id !== id);
  persist(next);
}

export function useSavedWishes() {
  const [items, setItems] = useState<SavedWish[]>(() => loadSavedWishes());

  useEffect(() => {
    const sync = () => setItems(loadSavedWishes());
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const remove = useCallback((id: string) => {
    deleteSavedWish(id);
  }, []);

  return { items, remove };
}
