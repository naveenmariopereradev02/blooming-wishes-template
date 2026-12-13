import type { ThemeId } from '../config';

export type OccasionId = 'birthday' | 'anniversary' | 'mothers-day' | 'graduation' | 'valentines' | 'christmas';

export type LangCode = 'en' | 'si' | 'ta' | 'hi';

/** Bundled background track IDs ('none' = explicitly silent). */
export type MusicTrackId = 'none' | 'music-box' | 'warm-piano' | 'festive-bells' | 'soft-strings';

export interface PreviewPhoto {
  src: string;
  alt: string;
}

/**
 * WishConfig (v2) — complete runtime configuration for a wish,
 * supporting both v1 legacy fields and optional Phase 1–8 extensions.
 */
export interface WishConfig {
  v: 2;
  /** Optional stable ID for guestbook / replies (Phase 8). */
  id?: string;
  theme: ThemeId;
  occasion?: OccasionId;
  lang?: LangCode;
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
  /** Allowlisted HTTPS/local image URLs persisted in share links (Phase 3). */
  photoUrls?: string[];
  /** Selected royalty-free music track ID (Phase 4). */
  musicTrackId?: MusicTrackId;
  /** Optional ISO datetime + IANA timezone for scheduled unlock (Phase 6). */
  unlockAt?: string;
  unlockTz?: string;
  /** Allowlisted HTTPS voice message URL (Phase 7). */
  voiceUrl?: string;
  /** Optional toggle to omit the Memories gallery when sending without photos. */
  hideMemories?: boolean;
  /** Session-only local object URLs selected in the Wish Creator (never serialized). */
  previewPhotos: PreviewPhoto[];
}
