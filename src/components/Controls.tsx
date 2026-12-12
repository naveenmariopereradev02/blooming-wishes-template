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
}

export default function Controls({ dark, hidden, showCreator, onOpenCreator }: Props) {
  const music = useMusic();
  const { wish } = useWish();
  const ui = getUi(wish.lang);
  const tone = dark
    ? 'bg-white/15 text-white border-white/25 hover:bg-white/25'
    : 'bg-white/70 text-wine border-white/80 hover:bg-white/90';

  return (
    <>
      {showCreator && onOpenCreator && (
        <button
          type="button"
          onClick={onOpenCreator}
          className={`font-display fixed z-[55] inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold shadow-sm backdrop-blur-md transition-colors sm:text-sm ${tone}`}
          style={{ top: 'max(12px, env(safe-area-inset-top))', left: 'max(12px, env(safe-area-inset-left))' }}
        >
          <span aria-hidden>✨</span>
          {ui.createBtn}
        </button>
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
