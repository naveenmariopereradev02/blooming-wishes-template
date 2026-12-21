/**
 * MusicPicker – Studio music selector for choosing one of the 4 bundled CC0
 * tracks (persisted by track ID in `?w=` shared links) or muting.
 */
import { config } from '../config';
import { useMusic } from '../lib/music';
import { MUSIC_TRACKS } from '../lib/tracks';
import { useWish } from '../lib/wish';
import type { MusicTrackId } from '../types/wish';
import { SoundIcon } from './Icons';

export default function MusicPicker() {
  const { wish, updateWish } = useWish();
  const music = useMusic();

  const defaultTrack: MusicTrackId = config.music.enabled
    ? (MUSIC_TRACKS.find((t) => t.src === config.music.src)?.id ?? 'music-box')
    : 'none';
  const selectedTrack: MusicTrackId = wish.musicTrackId ?? defaultTrack;

  const selectTrack = (id: MusicTrackId) => {
    updateWish({ musicTrackId: id });
    music.previewTrack(id);
  };

  return (
    <div className="rounded-2xl border border-black/8 bg-white/65 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-display text-wine text-xs font-semibold tracking-wider uppercase">
          Background Music (Optional · Loops)
        </span>

        {music.available && (
          <button
            type="button"
            onClick={music.toggleMute}
            aria-label={!music.playing || music.muted ? 'Unmute music' : 'Mute music'}
            aria-pressed={music.playing && !music.muted}
            className="font-display text-wine border-wine/20 hover:bg-blush/40 inline-flex min-h-[44px] items-center gap-1.5 rounded-full border bg-white px-3.5 text-xs font-semibold transition-colors"
          >
            <SoundIcon muted={!music.playing || music.muted} />
            {!music.playing || music.muted ? 'Unmute' : 'Mute'}
          </button>
        )}
      </div>

      <p className="font-body text-muted mt-1 text-sm leading-snug italic">
        Pick a bundled song to play on your shared link (starts automatically on first tap &amp; loops seamlessly).
      </p>

      {/* Bundled tracks + Silent option */}
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2" role="group" aria-label="Bundled background tracks">
        {MUSIC_TRACKS.map((track) => {
          const active = selectedTrack === track.id;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => selectTrack(track.id)}
              aria-pressed={active}
              className={`flex min-h-[48px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all ${
                active
                  ? 'border-rose bg-white shadow-xs ring-2 ring-[var(--color-rose)]/25'
                  : 'border-black/10 bg-white/60 hover:bg-white/90'
              }`}
            >
              <span aria-hidden className="text-lg leading-none">
                {track.emoji}
              </span>
              <span className="min-w-0 flex-1">
                <span className="font-display text-ink block truncate text-xs font-semibold">{track.label}</span>
                <span className="font-body text-muted block truncate text-xs italic">{track.mood}</span>
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => selectTrack('none')}
          aria-pressed={selectedTrack === 'none'}
          className={`flex min-h-[48px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all sm:col-span-2 ${
            selectedTrack === 'none'
              ? 'border-rose bg-white shadow-xs ring-2 ring-[var(--color-rose)]/25'
              : 'border-black/10 bg-white/60 hover:bg-white/90'
          }`}
        >
          <span aria-hidden className="text-lg leading-none">
            🔇
          </span>
          <span className="min-w-0 flex-1">
            <span className="font-display text-ink block text-xs font-semibold">No Music (Silent)</span>
            <span className="font-body text-muted block text-xs italic">Keep the wish completely quiet</span>
          </span>
        </button>
      </div>

      {music.loading && (
        <p className="font-body text-muted mt-2 text-xs italic">Loading track for seamless loop…</p>
      )}
    </div>
  );
}
