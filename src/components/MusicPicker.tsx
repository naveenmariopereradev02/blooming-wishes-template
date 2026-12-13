/**
 * MusicPicker – Studio music selector for choosing one of the 4 bundled CC0
 * tracks (persisted by track ID in `?w=` shared links), muting, or previewing
 * an optional local `.mp3` upload.
 */
import { useMusic } from '../lib/music';
import { MUSIC_TRACKS } from '../lib/tracks';
import { useWish } from '../lib/wish';
import type { MusicTrackId } from '../types/wish';
import { SoundIcon } from './Icons';

export default function MusicPicker() {
  const { wish, updateWish } = useWish();
  const music = useMusic();

  const selectedTrack: MusicTrackId = wish.musicTrackId ?? 'none';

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
          const active = !music.customTrackName && selectedTrack === track.id;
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
          aria-pressed={!music.customTrackName && selectedTrack === 'none'}
          className={`flex min-h-[48px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all sm:col-span-2 ${
            !music.customTrackName && selectedTrack === 'none'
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

      {/* Optional local .mp3 upload */}
      <div className="mt-4 border-t border-black/8 pt-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-display text-wine-soft text-[11px] font-semibold tracking-wider uppercase">
            Or Try Your Own MP3 (Local Only)
          </span>
          {music.customTrackName && (
            <button
              type="button"
              onClick={music.clearCustomFile}
              className="font-body text-rose-dark min-h-[36px] text-xs underline"
            >
              Remove MP3
            </button>
          )}
        </div>

        <div
          role="status"
          className="mt-2 rounded-xl border border-[#ecd28f] bg-[#fff8e6] px-3 py-2 text-xs leading-snug text-[#7a5206]"
        >
          Local preview only — uploaded MP3 files won&apos;t appear in shared links. Pick one of the 4 songs above to
          include music in your shared link, or save your file as <code className="not-italic">/public/music.mp3</code>{' '}
          when self-hosting.
        </div>

        {music.customTrackName && (
          <p className="font-body text-wine mt-2 flex items-center gap-2 text-sm font-medium">
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--color-rose)]" aria-hidden />
            <span className="truncate">{music.customTrackName}</span>
            <span className="text-muted shrink-0 text-xs italic">
              ({music.playing && !music.muted ? 'playing · looping' : 'muted'})
            </span>
          </p>
        )}

        {music.loading && (
          <p className="font-body text-muted mt-2 text-xs italic">Loading track for seamless loop…</p>
        )}

        {music.error && (
          <p role="alert" className="font-body text-rose-dark mt-2 text-sm font-medium">
            {music.error}
          </p>
        )}

        <input
          type="file"
          accept=".mp3,audio/mpeg"
          aria-label="Upload custom MP3 for local preview"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void music.loadCustomFile(file);
            e.target.value = '';
          }}
          className="font-body text-ink mt-2.5 block w-full text-sm file:mr-3 file:min-h-[40px] file:cursor-pointer file:rounded-full file:border-0 file:bg-[var(--color-blush)] file:px-4 file:py-1.5 file:font-semibold file:text-[var(--color-wine)]"
        />
      </div>
    </div>
  );
}
