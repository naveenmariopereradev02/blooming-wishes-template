/**
 * Occasion presets (Birthday, Anniversary, Mother's Day, Graduation, Valentine's).
 * Each preset defines default theme, tree heart palette, confetti palette, and localized copy.
 */
import type { ThemeId } from '../config';
import type { HeartTone } from '../components/GlossyHeart';
import type { LangCode, MusicTrackId, OccasionId, WishConfig } from '../types/wish';
import { getPresetText } from './i18n';

export type CenterpieceKind =
  | 'heart-tree'
  | 'cake'
  | 'christmas-tree'
  | 'graduation'
  | 'anniversary'
  | 'valentines';

export interface OccasionPreset {
  id: OccasionId;
  emoji: string;
  defaultTheme: ThemeId;
  centerpiece: CenterpieceKind;
  defaultTrack: Exclude<MusicTrackId, 'none'>;
  heartTones: HeartTone[];
  confettiPalette: string[];
}

export const OCCASION_PRESETS: OccasionPreset[] = [
  {
    id: 'birthday',
    emoji: '🎂',
    defaultTheme: 'rose',
    centerpiece: 'cake',
    defaultTrack: 'music-box',
    heartTones: ['pink', 'orange', 'yellow', 'blush', 'rose'],
    confettiPalette: ['#f2576f', '#ff8fa3', '#ffb3c1', '#f7a65b', '#f2c14e', '#d94452'],
  },
  {
    id: 'anniversary',
    emoji: '💍',
    defaultTheme: 'lavender',
    centerpiece: 'anniversary',
    defaultTrack: 'soft-strings',
    heartTones: ['rose', 'pink', 'blush', 'yellow'],
    confettiPalette: ['#9333ea', '#c084fc', '#f472b6', '#e9b949', '#fbcfe8'],
  },
  {
    id: 'mothers-day',
    emoji: '💐',
    defaultTheme: 'sunset',
    centerpiece: 'heart-tree',
    defaultTrack: 'warm-piano',
    heartTones: ['pink', 'orange', 'yellow', 'blush'],
    confettiPalette: ['#d95d39', '#fb923c', '#f472b6', '#eab308', '#fed7aa'],
  },
  {
    id: 'graduation',
    emoji: '🎓',
    defaultTheme: 'emerald',
    centerpiece: 'graduation',
    defaultTrack: 'festive-bells',
    heartTones: ['yellow', 'orange', 'blush', 'pink'],
    confettiPalette: ['#1f7a5c', '#34d399', '#d9a441', '#fde68a', '#6ee7b7'],
  },
  {
    id: 'valentines',
    emoji: '💘',
    defaultTheme: 'rose',
    centerpiece: 'valentines',
    defaultTrack: 'soft-strings',
    heartTones: ['rose', 'pink', 'blush', 'rose'],
    confettiPalette: ['#e11d48', '#fb7185', '#f43f5e', '#fda4af', '#fff1f2'],
  },
  {
    id: 'christmas',
    emoji: '🎄',
    defaultTheme: 'emerald',
    centerpiece: 'christmas-tree',
    defaultTrack: 'festive-bells',
    heartTones: ['rose', 'yellow', 'orange', 'blush'],
    confettiPalette: ['#4ade80', '#22c55e', '#d94452', '#facc15', '#ffffff', '#ef4444'],
  },
];

export function getPreset(occasion: OccasionId = 'birthday'): OccasionPreset {
  return OCCASION_PRESETS.find((p) => p.id === occasion) ?? OCCASION_PRESETS[0];
}

/** Builds a full WishConfig patch from an occasion preset + language. */
export function applyPreset(occasion: OccasionId, lang: LangCode = 'en', includeTheme = true): Partial<WishConfig> {
  const preset = getPreset(occasion);
  const text = getPresetText(occasion, lang);
  return {
    ...(includeTheme ? { theme: preset.defaultTheme, musicTrackId: preset.defaultTrack } : {}),
    occasion,
    lang,
    splashSubtitle: text.splashSubtitle,
    treeScript: text.treeScript,
    memoriesTitle: text.memoriesTitle,
    messageTitle: text.messageTitle,
    messageLines: [...text.messageLines],
    signature: text.signature,
    giftTitle: text.giftTitle,
    giftText: text.giftText,
    giftBadge: text.giftBadge,
    finalLine: text.finalLine,
  };
}
