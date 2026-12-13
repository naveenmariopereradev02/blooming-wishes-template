/**
 * CountdownLock – Phase 6 scheduled unlock screen.
 * Ticks every second, handles visibility changes (waking tabs auto-unlock immediately),
 * and automatically reveals the wish when the target UTC timestamp is reached.
 */
import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { config } from '../config';
import { formatUnlockDate, getLocalTimeZone, getRemainingParts, isValidTimeZone } from '../lib/schedule';
import { useWish } from '../lib/wish';
import Petals from './Petals';
import TargetIcon from './TargetIcon';

interface Props {
  unlockAt: string;
  unlockTz?: string;
  onUnlocked: () => void;
  contained?: boolean;
  onOpenCreator?: () => void;
}

export default function CountdownLock({ unlockAt, unlockTz, onUnlocked, contained = false, onOpenCreator }: Props) {
  const { wish, isSharedLink } = useWish();
  const reduced = useReducedMotion();
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      setNowMs(now);
      if (getRemainingParts(unlockAt, now).totalMs <= 0) {
        onUnlocked();
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [unlockAt, onUnlocked]);

  const remaining = getRemainingParts(unlockAt, nowMs);
  const displayTz = isValidTimeZone(unlockTz) ? unlockTz : getLocalTimeZone();
  const localTz = getLocalTimeZone();
  const formattedTarget = formatUnlockDate(unlockAt, displayTz, wish.lang ?? 'en');
  const formattedLocal = displayTz !== localTz ? formatUnlockDate(unlockAt, localTz, wish.lang ?? 'en') : '';

  const pad = (n: number) => String(n).padStart(2, '0');
  const units = [
    { label: 'Days', value: String(remaining.days) },
    { label: 'Hours', value: pad(remaining.hours) },
    { label: 'Mins', value: pad(remaining.minutes) },
    { label: 'Secs', value: pad(remaining.seconds) },
  ];

  return (
    <section
      aria-label="Scheduled surprise countdown"
      className={`bg-warm ${
        contained ? 'absolute px-3 py-6' : 'fixed min-h-[100svh] px-4 py-10'
      } inset-0 z-45 flex flex-col items-center justify-center overflow-y-auto text-center`}
    >
      <Petals count={contained ? 4 : 10} contained={contained} />

      {!contained && config.showCreatorButton && !isSharedLink && onOpenCreator && (
        <button
          type="button"
          onClick={onOpenCreator}
          className="font-display text-wine fixed z-50 inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/80 bg-white/75 px-3.5 text-xs font-semibold shadow-sm backdrop-blur-md transition-colors hover:bg-white"
          style={{ top: 'max(12px, env(safe-area-inset-top))', left: 'max(12px, env(safe-area-inset-left))' }}
        >
          <span aria-hidden>✨</span>
          Create Your Own
        </button>
      )}

      <motion.div
        className={`glass relative z-10 w-full ${contained ? 'max-w-[305px] px-4 py-5' : 'max-w-md px-6 py-8 sm:px-9'}`}
        initial={{ opacity: 0, y: reduced || contained ? 0 : 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0.2 : 0.6 }}
      >
        <div className="mx-auto mb-3 flex justify-center">
          <TargetIcon
            occasion={wish.occasion}
            size={contained ? 62 : 84}
            className="drop-shadow-[0_12px_20px_rgba(122,31,43,0.22)]"
          />
        </div>

        <p className="font-body text-rose-dark text-xs tracking-widest uppercase italic">
          A surprise awaits
        </p>
        <h1
          className={`font-display text-wine mt-1 leading-tight font-bold ${
            contained ? 'text-lg' : 'text-[clamp(1.35rem,5vw,1.9rem)]'
          }`}
        >
          Opening soon for {wish.callName || 'You'}
        </h1>

        <div
          role="timer"
          aria-live="off"
          className={`mt-5 grid grid-cols-4 ${contained ? 'gap-1.5' : 'gap-2.5'}`}
        >
          {units.map((u) => (
            <div
              key={u.label}
              className={`rounded-2xl border border-black/8 bg-white/80 shadow-xs ${contained ? 'py-2' : 'py-3'}`}
            >
              <span
                className={`font-display text-wine block font-bold tabular-nums ${
                  contained ? 'text-xl' : 'text-[clamp(1.35rem,5vw,2rem)]'
                }`}
              >
                {u.value}
              </span>
              <span className="font-body text-muted block text-[11px] tracking-wider uppercase">{u.label}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-1">
          <p className="font-body text-ink/80 text-xs sm:text-sm">
            Unlocks on <strong className="font-semibold">{formattedTarget}</strong>{' '}
            <span className="text-muted">({displayTz})</span>
          </p>
          {formattedLocal && (
            <p className="font-body text-muted text-xs italic">
              Your local time: {formattedLocal} ({localTz})
            </p>
          )}
        </div>

        <p className="font-body text-muted mt-4 text-[11px] leading-snug italic opacity-85">
          Soft countdown lock — this page opens automatically as soon as the timer hits zero.
        </p>
      </motion.div>
    </section>
  );
}
