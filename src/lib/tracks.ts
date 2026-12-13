/**
 * tracks.ts – catalog of the 4 bundled CC0 background tracks (see public/music/CREDITS.md).
 * Only these IDs are accepted from shared `?w=` links.
 */
import type { MusicTrackId } from '../types/wish';

export interface MusicTrack {
  id: Exclude<MusicTrackId, 'none'>;
  label: string;
  mood: string;
  emoji: string;
  src: string;
}

export const MUSIC_TRACKS: MusicTrack[] = [
  { id: 'music-box', label: 'Music Box Lullaby', mood: 'sweet · playful', emoji: '🎠', src: '/music/music-box.m4a' },
  { id: 'warm-piano', label: 'Warm Piano', mood: 'tender · heartfelt', emoji: '🎹', src: '/music/warm-piano.m4a' },
  { id: 'festive-bells', label: 'Festive Bells', mood: 'joyful · upbeat', emoji: '🔔', src: '/music/festive-bells.m4a' },
  { id: 'soft-strings', label: 'Soft Romance', mood: 'romantic · calm', emoji: '🎻', src: '/music/soft-strings.m4a' },
];

const VALID_IDS = new Set<string>(['none', ...MUSIC_TRACKS.map((t) => t.id)]);

export function isValidTrackId(value: unknown): value is MusicTrackId {
  return typeof value === 'string' && VALID_IDS.has(value);
}

export function getTrack(id?: MusicTrackId): MusicTrack | undefined {
  return MUSIC_TRACKS.find((t) => t.id === id);
}

/**
 * Resolves which audio file should play:
 *  • a bundled track ID → its file
 *  • 'none'             → silence
 *  • undefined          → the self-hosted default (`config.music.src`) if enabled
 */
export function resolveTrackSrc(id: MusicTrackId | undefined, fallbackSrc: string | null): string | null {
  if (id === 'none') return null;
  return getTrack(id)?.src ?? fallbackSrc;
}
