/**
 * Floating controls:
 *   • Top-left: "Create Your Own" template studio pill (when enabled)
 *   • Top-right: optional music mute/unmute icon button
 * All targets are 44px+ and respect safe-area insets.
 */
import { getUi } from '../lib/i18n';
import { useMusic } from '../lib/music';
import { useWish } from '../lib/wish';
import { SoundIcon } from './Icons';

interface Props {
  dark?: boolean;
  hidden?: boolean;
  showCreator?: boolean;
  onOpenCreator?: () => void;
  onOpenSaved?: () => void;
  savedCount?: number;
}

export default function Controls({ dark, hidden, showCreator, onOpenCreator, onOpenSaved, savedCount = 0 }: Props) {
  const music = useMusic();
  const { wish } = useWish();
  const ui = getUi(wish.lang);
  const tone = dark
    ? 'bg-white/15 text-white border-white/25 hover:bg-white/25'
    : 'bg-white/70 text-wine border-white/80 hover:bg-white/90';

  return (
    <>
      {showCreator && onOpenCreator && (
        <div
          className="fixed z-[55] flex flex-row items-center gap-1.5 sm:flex-col sm:items-start sm:gap-2"
          style={{ top: 'max(12px, env(safe-area-inset-top))', left: 'max(12px, env(safe-area-inset-left))' }}
        >
          <button
            type="button"
            onClick={onOpenCreator}
            className={`font-display inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-semibold whitespace-nowrap shadow-sm backdrop-blur-md transition-colors sm:px-3.5 sm:text-sm ${tone}`}
          >
            <span aria-hidden>✨</span>
            {ui.createBtn}
          </button>

          {onOpenSaved && (
            <button
              type="button"
              onClick={onOpenSaved}
              className={`font-display inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-semibold whitespace-nowrap shadow-sm backdrop-blur-md transition-colors sm:px-3.5 sm:text-sm ${tone}`}
            >
              <span aria-hidden>💌</span>
              <span>My Created</span>
              {savedCount > 0 && (
                <span className="ml-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--color-rose)] px-1.5 text-[11px] font-bold text-white">
                  {savedCount}
                </span>
              )}
            </button>
          )}
        </div>
      )}

      {music.available && !hidden && (
        <button
          type="button"
          onClick={music.toggleMute}
          aria-label={!music.playing || music.muted ? 'Play music' : 'Mute music'}
          aria-pressed={music.playing && !music.muted}
          className={`icon-btn fixed z-[55] border backdrop-blur-md transition-colors ${tone}`}
          style={{ top: 'max(12px, env(safe-area-inset-top))', right: 'max(12px, env(safe-area-inset-right))' }}
        >
          <SoundIcon muted={!music.playing || music.muted} />
        </button>
      )}
    </>
  );
}
