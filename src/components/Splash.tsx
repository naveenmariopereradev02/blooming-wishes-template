/**
 * Scene 2 – Birthday splash
 * -------------------------
 * Letterboxed red→pink band, giant display serif "Happy Birthday",
 * a hand-drawn gold underline drawn stroke by stroke, then the subtitle.
 * Auto-advances smoothly after `config.splashDuration`.
 */
import { motion, useReducedMotion } from 'framer-motion';
import { useEffect } from 'react';
import { config } from '../config';
import { getPresetText, getUi } from '../lib/i18n';
import { useWish } from '../lib/wish';

interface Props {
  onDone: () => void;
  contained?: boolean;
}

export default function Splash({ onDone, contained = false }: Props) {
  const { wish } = useWish();
  const ui = getUi(wish.lang);
  const presetText = getPresetText(wish.occasion, wish.lang);
  const nonLatin = wish.lang && wish.lang !== 'en';
  const reduced = useReducedMotion();

  useEffect(() => {
    if (contained) return;
    const id = window.setTimeout(onDone, config.splashDuration);
    return () => window.clearTimeout(id);
  }, [onDone, contained]);

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: reduced ? 0 : 24 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.9, ease: [0.2, 0.7, 0.2, 1] as const },
  });

  // Hand-drawn stroke via CSS stroke-dashoffset (see .draw-stroke in index.css)
  const draw = (delay: number, duration: number) =>
    reduced
      ? {}
      : {
          pathLength: 1,
          className: 'draw-stroke',
          style: { '--delay': `${delay}s`, '--dur': `${duration}s` } as React.CSSProperties,
        };

  return (
    <motion.section
      aria-label="Happy Birthday"
      className={`bg-letterbox ${contained ? 'absolute' : 'fixed'} inset-0 z-40 overflow-hidden select-none`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.35 } }}
      exit={{ opacity: 0, transition: { duration: 0.9, ease: 'easeInOut' } }}
    >
      {/* The red band between the letterbox bars */}
      <motion.div
        className="absolute inset-x-0 flex flex-col items-center justify-center px-5 text-center"
        style={{
          top: contained ? '48px' : 'clamp(24px, 12dvh, 140px)',
          bottom: contained ? '48px' : 'clamp(24px, 12dvh, 140px)',
          background: 'var(--splash-bg)',
        }}
        initial={{ scaleY: reduced || contained ? 1 : 0.85 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: contained ? 0.2 : 0.9, ease: [0.2, 0.7, 0.2, 1] }}
      >
        {/* soft sheen */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(60% 50% at 70% 20%, rgba(255,255,255,.14), transparent 70%)' }}
        />

        <motion.p {...rise(contained ? 0 : 0.3)} className="font-body relative mb-2 text-[clamp(0.9rem,3.4vw,1.15rem)] text-white/85 italic">
          {ui.splashKicker}
        </motion.p>

        <h1
          className="font-display relative leading-[0.94] font-bold text-white"
          style={{
            fontSize: contained
              ? nonLatin
                ? '1.9rem'
                : '2.9rem'
              : nonLatin
                ? 'clamp(2rem, min(10.5vw, 12.5dvh), 6rem)'
                : 'clamp(2.8rem, min(15vw, 16.5dvh), 9.2rem)',
            textShadow: '0 6px 30px rgba(90, 10, 25, .25)',
            letterSpacing: '-0.01em',
          }}
        >
          <motion.span {...rise(0.55)} className="block">
            {presetText.splashTitleTop}
          </motion.span>
          <motion.span {...rise(0.8)} className="relative block">
            {presetText.splashTitleBottom}
            {/* Hand-drawn gold underline – two strokes */}
            <svg
              aria-hidden
              viewBox="0 0 420 60"
              preserveAspectRatio="none"
              className="absolute left-1/2 w-[78%] -translate-x-1/2"
              style={{ top: '96%', height: '0.32em' }}
            >
              <path
                {...draw(1.45, 0.75)}
                d="M8 34 C 70 18, 150 40, 230 26 S 360 16, 412 24"
                fill="none"
                stroke="#f2c14e"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path
                {...draw(2.1, 0.55)}
                d="M70 46 C 150 34, 250 50, 350 38"
                fill="none"
                stroke="#f7d57a"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </svg>
          </motion.span>
        </h1>

        <motion.p
          {...rise(2.5)}
          className="font-body relative mt-[4.5svh] text-[clamp(1rem,3.6vw,1.35rem)] tracking-wide text-white/90 italic"
        >
          {wish.splashSubtitle}
        </motion.p>
      </motion.div>
    </motion.section>
  );
}
