/**
 * Gentle falling petals + tiny hearts (fixed background layer).
 * Pure CSS animation (transform/opacity) – no JS per frame.
 * Hidden automatically when the user prefers reduced motion.
 */
import { useMemo } from 'react';
import { seeded } from '../lib/hooks';

interface Props {
  /** Number of petals; doubles during the celebration. */
  count?: number;
  contained?: boolean;
}

const PETAL_COLORS = ['#f7b7c2', '#f39aab', '#fbd0c4', '#f6c27a', '#f9a8b8'];

export default function Petals({ count = 14, contained = false }: Props) {
  const petals = useMemo(() => {
    const rnd = seeded(7 + count);
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: rnd() * 100,
      size: 8 + rnd() * 10,
      dur: 11 + rnd() * 10,
      delay: -rnd() * 20, // negative → already mid-fall on first paint
      dx: (rnd() - 0.5) * 160,
      rot: (rnd() > 0.5 ? 1 : -1) * (200 + rnd() * 360),
      o: 0.45 + rnd() * 0.4,
      heart: rnd() < 0.3,
      color: PETAL_COLORS[Math.floor(rnd() * PETAL_COLORS.length)],
    }));
  }, [count]);

  return (
    <div
      aria-hidden
      className={`pointer-events-none ${contained ? 'absolute' : 'fixed'} inset-0 z-0 overflow-hidden`}
      style={{ contain: 'strict' }}
    >
      {petals.map((p) => (
        <span
          key={p.id}
          className="petal"
          style={
            {
              left: `${p.left}%`,
              width: p.size,
              height: p.size,
              '--dur': `${p.dur}s`,
              '--delay': `${p.delay}s`,
              '--dx': `${p.dx}px`,
              '--rot': `${p.rot}deg`,
              '--o': p.o,
            } as React.CSSProperties
          }
        >
          {p.heart ? (
            <svg viewBox="0 0 32 32" width="100%" height="100%">
              <use href="#heart-blush" />
            </svg>
          ) : (
            <svg viewBox="0 0 20 20" width="100%" height="100%">
              <path d="M10 0C15 4 17 10 10 20C3 10 5 4 10 0z" fill={p.color} />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
