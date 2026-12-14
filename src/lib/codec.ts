import LZString from 'lz-string';

const { compressToEncodedURIComponent, decompressFromEncodedURIComponent } = LZString;
import type { ThemeId } from '../config';
import type { LangCode, OccasionId, WishConfig } from '../types/wish';
import { isValidTimeZone } from './schedule';
import { isValidTrackId } from './tracks';

const VALID_THEMES = new Set<ThemeId>(['rose', 'sunset', 'lavender', 'emerald']);
const VALID_OCCASIONS = new Set<OccasionId>(['birthday', 'anniversary', 'mothers-day', 'graduation', 'valentines', 'christmas']);
const VALID_LANGS = new Set<LangCode>(['en', 'si', 'ta', 'hi']);

const MAX_SHORT = 80;
const MAX_LINE = 220;
const MAX_LINES = 12;
const MAX_PHOTOS = 6;
const MAX_URL_LEN = 320;
const MAX_RAW_PARAM_LEN = 4096;

/** Compact wire payload (v1 legacy or v2 compressed). */
interface WirePayload {
  v?: unknown;
  id?: unknown;
  t?: unknown;
  o?: unknown;
  l?: unknown;
  c?: unknown;
  ss?: unknown;
  ts?: unknown;
  mt?: unknown;
  mti?: unknown;
  ml?: unknown;
  sg?: unknown;
  gt?: unknown;
  gx?: unknown;
  gb?: unknown;
  fl?: unknown;
  p?: unknown;
  m?: unknown;
  ua?: unknown;
  utz?: unknown;
  vu?: unknown;
  hm?: unknown;
}

/** Strips control characters and angle brackets to neutralize raw HTML/tag injection. */
export function sanitizeText(value: unknown, maxLen: number): string | undefined {
  if (typeof value !== 'string') return undefined;
  const cleaned = value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim();
  if (!cleaned) return undefined;
  return cleaned.slice(0, maxLen);
}

/** Allows only HTTPS Cloudinary URLs or own `/public` relative asset paths. */
export function isAllowedUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_URL_LEN) return false;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//') && !trimmed.includes('..') && !/[\s<>]/.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && parsed.hostname === 'res.cloudinary.com';
  } catch {
    return false;
  }
}

function decodeBase64Url(b64: string): string {
  const norm = b64.replace(/-/g, '+').replace(/_/g, '/');
  const pad = norm.length % 4 ? '='.repeat(4 - (norm.length % 4)) : '';
  const bin = atob(norm + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function parseRawParam(raw: string): Record<string, unknown> | null {
  if (!raw || raw.length > MAX_RAW_PARAM_LEN) return null;

  // 1. Try v2 lz-string compressed payload
  try {
    const json = decompressFromEncodedURIComponent(raw);
    if (json) {
      const parsed: unknown = JSON.parse(json);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    }
  } catch {
    // fall through to v1 decoder
  }

  // 2. Fallback to legacy v1 base64url JSON payload
  try {
    const json = decodeBase64Url(raw);
    const parsed: unknown = JSON.parse(json);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    return null;
  }

  return null;
}

/** Normalizes either a v1 legacy object or a v2 object into a validated v2 WishConfig. */
export function migrateV1ToV2(rawObj: Record<string, unknown>, defaults: WishConfig): WishConfig {
  const p = rawObj as WirePayload;

  const str = (v: unknown, fallback: string, cap = MAX_LINE) => sanitizeText(v, cap) ?? fallback;
  const optStr = (v: unknown, cap = MAX_SHORT) => sanitizeText(v, cap);

  const theme = typeof p.t === 'string' && VALID_THEMES.has(p.t as ThemeId) ? (p.t as ThemeId) : defaults.theme;
  const occasion =
    typeof p.o === 'string' && VALID_OCCASIONS.has(p.o as OccasionId) ? (p.o as OccasionId) : defaults.occasion;
  const lang = typeof p.l === 'string' && VALID_LANGS.has(p.l as LangCode) ? (p.l as LangCode) : defaults.lang;

  const messageLines = Array.isArray(p.ml)
    ? p.ml
        .map((item) => sanitizeText(item, MAX_LINE))
        .filter((line): line is string => Boolean(line))
        .slice(0, MAX_LINES)
    : [];

  const photoUrls = Array.isArray(p.p)
    ? p.p.filter((u): u is string => isAllowedUrl(u)).slice(0, MAX_PHOTOS)
    : undefined;

  const id = optStr(p.id, 48);
  const rawTrack =
    p.m === 'soft-strings'
      ? 'golden-harp'
      : p.m === 'festive-bells'
        ? 'jingle-bells'
        : p.m;
  const musicTrackId = isValidTrackId(rawTrack) ? rawTrack : undefined;
  const rawUnlock = optStr(p.ua, 40);
  const unlockAt = rawUnlock && !Number.isNaN(Date.parse(rawUnlock)) ? rawUnlock : undefined;
  const rawTz = optStr(p.utz, 64);
  const unlockTz = unlockAt ? (isValidTimeZone(rawTz) ? rawTz.trim() : 'UTC') : undefined;
  const voiceUrl = isAllowedUrl(p.vu) ? p.vu : undefined;
  const hideMemories = p.hm === 1 || p.hm === true ? true : undefined;

  return {
    v: 2,
    ...(id ? { id } : {}),
    theme,
    ...(occasion ? { occasion } : {}),
    ...(lang ? { lang } : {}),
    callName: str(p.c, defaults.callName, MAX_SHORT),
    splashSubtitle: str(p.ss, defaults.splashSubtitle, MAX_LINE),
    treeScript: str(p.ts, defaults.treeScript, MAX_SHORT),
    memoriesTitle: str(p.mt, defaults.memoriesTitle, MAX_SHORT),
    messageTitle: str(p.mti, defaults.messageTitle, MAX_SHORT),
    messageLines: messageLines.length > 0 ? messageLines : [...defaults.messageLines],
    signature: str(p.sg, defaults.signature, MAX_LINE),
    giftTitle: str(p.gt, defaults.giftTitle, MAX_SHORT),
    giftText: str(p.gx, defaults.giftText, MAX_LINE),
    giftBadge: str(p.gb, defaults.giftBadge, 48),
    finalLine: str(p.fl, defaults.finalLine, MAX_SHORT),
    ...(photoUrls && photoUrls.length > 0 ? { photoUrls } : {}),
    ...(musicTrackId ? { musicTrackId } : {}),
    ...(unlockAt ? { unlockAt } : {}),
    ...(unlockTz ? { unlockTz } : {}),
    ...(voiceUrl ? { voiceUrl } : {}),
    ...(hideMemories ? { hideMemories } : {}),
    previewPhotos: [],
  };
}

/** Encodes changed fields as `{ v: 2, ... }` compressed with lz-string. Returns empty string if unchanged. */
export function encodeWishPayload(wish: WishConfig, defaults: WishConfig): string {
  const payload: WirePayload = { v: 2 };

  if (wish.id) payload.id = sanitizeText(wish.id, 48);
  if (wish.theme !== defaults.theme) payload.t = wish.theme;
  if (wish.occasion && wish.occasion !== defaults.occasion) payload.o = wish.occasion;
  if (wish.lang && wish.lang !== defaults.lang) payload.l = wish.lang;
  if (wish.callName !== defaults.callName) payload.c = sanitizeText(wish.callName, MAX_SHORT);
  if (wish.splashSubtitle !== defaults.splashSubtitle) payload.ss = sanitizeText(wish.splashSubtitle, MAX_LINE);
  if (wish.treeScript !== defaults.treeScript) payload.ts = sanitizeText(wish.treeScript, MAX_SHORT);
  if (wish.memoriesTitle !== defaults.memoriesTitle) payload.mt = sanitizeText(wish.memoriesTitle, MAX_SHORT);
  if (wish.messageTitle !== defaults.messageTitle) payload.mti = sanitizeText(wish.messageTitle, MAX_SHORT);
  if (JSON.stringify(wish.messageLines) !== JSON.stringify(defaults.messageLines)) {
    payload.ml = wish.messageLines.slice(0, MAX_LINES).map((l) => sanitizeText(l, MAX_LINE) ?? '');
  }
  if (wish.signature !== defaults.signature) payload.sg = sanitizeText(wish.signature, MAX_LINE);
  if (wish.giftTitle !== defaults.giftTitle) payload.gt = sanitizeText(wish.giftTitle, MAX_SHORT);
  if (wish.giftText !== defaults.giftText) payload.gx = sanitizeText(wish.giftText, MAX_LINE);
  if (wish.giftBadge !== defaults.giftBadge) payload.gb = sanitizeText(wish.giftBadge, 48);
  if (wish.finalLine !== defaults.finalLine) payload.fl = sanitizeText(wish.finalLine, MAX_SHORT);
  if (wish.photoUrls && wish.photoUrls.length > 0) {
    const validPhotos = wish.photoUrls.filter(isAllowedUrl).slice(0, MAX_PHOTOS);
    if (validPhotos.length > 0) payload.p = validPhotos;
  }
  if (isValidTrackId(wish.musicTrackId)) payload.m = wish.musicTrackId;
  if (wish.unlockAt && !Number.isNaN(Date.parse(wish.unlockAt))) {
    payload.ua = sanitizeText(wish.unlockAt, 40);
    if (isValidTimeZone(wish.unlockTz)) payload.utz = wish.unlockTz.trim();
  }
  if (wish.voiceUrl && isAllowedUrl(wish.voiceUrl)) payload.vu = wish.voiceUrl;
  if (wish.hideMemories) payload.hm = 1;

  if (Object.keys(payload).length <= 1) return '';
  return compressToEncodedURIComponent(JSON.stringify(payload));
}

/** Decodes `?w=...` (v2 lz-string or v1 base64url) safely, falling back to defaults on invalid data. */
export function decodeWishPayload(search: string, defaults: WishConfig): { wish: WishConfig; isShared: boolean } {
  try {
    const raw = new URLSearchParams(search).get('w');
    if (!raw) return { wish: defaults, isShared: false };
    const parsed = parseRawParam(raw);
    if (!parsed) return { wish: defaults, isShared: false };
    return { wish: migrateV1ToV2(parsed, defaults), isShared: true };
  } catch {
    return { wish: defaults, isShared: false };
  }
}
