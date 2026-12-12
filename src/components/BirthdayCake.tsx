/**
 * Scene 3 (Birthday preset) – Two-tier Birthday Cake with glossy strawberries,
 * cream swirls, berry drips, blueberries, sprinkles, and flickering candles.
 */
import { useReducedMotion } from 'framer-motion';
import { useEffect, useId } from 'react';

const REVEAL_MS = 1800;

interface Props {
  onBloomed: () => void;
  className?: string;
  instant?: boolean;
}

const CANDLES = [
  { x: 196, topY: 162, h: 66, fill: '#f472b6', stripe: '#fbcfe8', dur: 1.05, delay: -0.2 },
  { x: 223, topY: 150, h: 74, fill: '#fbbf24', stripe: '#fef08a', dur: 1.2, delay: -0.7 },
  { x: 250, topY: 142, h: 80, fill: '#ef4444', stripe: '#fecaca', dur: 0.95, delay: -0.4 },
  { x: 277, topY: 150, h: 74, fill: '#38bdf8', stripe: '#bae6fd', dur: 1.15, delay: -0.9 },
  { x: 304, topY: 162, h: 66, fill: '#a78bfa', stripe: '#ddd6fe', dur: 1.1, delay: -0.5 },
];

const SPRINKLES = [
  { x: 142, y: 410, rot: 25, c: '#f43f5e' },
  { x: 168, y: 432, rot: -30, c: '#facc15' },
  { x: 204, y: 416, rot: 45, c: '#38bdf8' },
  { x: 244, y: 438, rot: -15, c: '#f472b6' },
  { x: 282, y: 418, rot: 35, c: '#4ade80' },
  { x: 320, y: 435, rot: -40, c: '#fb923c' },
  { x: 356, y: 412, rot: 20, c: '#facc15' },
  { x: 186, y: 318, rot: -25, c: '#facc15' },
  { x: 226, y: 306, rot: 40, c: '#38bdf8' },
  { x: 272, y: 314, rot: -35, c: '#4ade80' },
  { x: 312, y: 302, rot: 18, c: '#fb923c' },
];

const SPARKLES = [
  { x: 112, y: 196, s: 12, dur: 2.1, delay: -0.3 },
  { x: 392, y: 186, s: 14, dur: 1.8, delay: -1.1 },
  { x: 96, y: 340, s: 10, dur: 2.4, delay: -0.7 },
  { x: 408, y: 332, s: 11, dur: 1.9, delay: -1.5 },
  { x: 250, y: 84, s: 13, dur: 2.0, delay: -0.4 },
];

/** Glossy hand-drawn strawberry with golden seeds and fresh green leaves. */
function Strawberry({ x, y, scale = 1, rot = 0, gradId }: { x: number; y: number; scale?: number; rot?: number; gradId: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      {/* Plump berry body */}
      <path
        d="M 0 -16 C 14 -16, 17 -2, 11 11 C 7 18, 2 21, 0 21 C -2 21, -7 18, -11 11 C -17 -2, -14 -16, 0 -16 Z"
        fill={`url(#${gradId})`}
      />
      {/* Gloss highlight */}
      <ellipse cx="-5.5" cy="-4" rx="3.2" ry="6.2" fill="#ffffff" fillOpacity="0.4" transform="rotate(-14 -5.5 -4)" />
      {/* Tiny golden seeds */}
      <g fill="#fde68a" fillOpacity="0.88">
        <ellipse cx="-6" cy="2" rx="1" ry="1.6" />
        <ellipse cx="0" cy="-2" rx="1" ry="1.6" />
        <ellipse cx="6" cy="1" rx="1" ry="1.6" />
        <ellipse cx="-3" cy="9" rx="1" ry="1.5" />
        <ellipse cx="4" cy="8" rx="1" ry="1.5" />
        <ellipse cx="0" cy="14" rx="0.9" ry="1.4" />
      </g>
      {/* Green leafy crown */}
      <path
        d="M 0 -15 C -4 -21, -12 -19, -11 -13 C -7 -13, -3 -12, 0 -14 C 3 -12, 7 -13, 11 -13 C 12 -19, 4 -21, 0 -15 Z"
        fill="#22c55e"
      />
      <path d="M 0 -14 L -4 -20 L 0 -17 L 4 -20 Z" fill="#4ade80" />
    </g>
  );
}

/** Glossy blueberry accent. */
function Blueberry({ x, y, r = 7 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#3b5998" />
      <circle cx={-r * 0.25} cy={-r * 0.28} r={r * 0.35} fill="#93c5fd" fillOpacity="0.55" />
      <circle cx={r * 0.15} cy={-r * 0.45} r={r * 0.2} fill="#1e3a8a" fillOpacity="0.65" />
    </g>
  );
}

export default function BirthdayCake({ onBloomed, className, instant = false }: Props) {
  const reduced = useReducedMotion();
  const uid = useId();

  const tier1Id = `${uid}-tier1`;
  const tier2Id = `${uid}-tier2`;
  const dripId = `${uid}-drip`;
  const berryId = `${uid}-berry`;
  const standId = `${uid}-stand`;
  const flameId = `${uid}-flame`;
  const haloId = `${uid}-halo`;
  const groundId = `${uid}-ground`;

  useEffect(() => {
    if (instant) {
      onBloomed();
      return;
    }
    const id = window.setTimeout(onBloomed, reduced ? 600 : REVEAL_MS);
    return () => window.clearTimeout(id);
  }, [onBloomed, reduced, instant]);

  return (
    <svg
      viewBox="0 0 500 600"
      className={className}
      style={{ transform: 'translateZ(0)', contain: 'layout paint style' }}
      role="img"
      aria-label="A two-tier birthday cake decorated with glossy strawberries, whipped cream, berry glaze, blueberries, sprinkles, and flickering candles"
    >
      <defs>
        <linearGradient id={tier1Id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fde6d8" />
          <stop offset="35%" stopColor="#fff7f1" />
          <stop offset="78%" stopColor="#fce2d4" />
          <stop offset="100%" stopColor="#f3c8b6" />
        </linearGradient>
        <linearGradient id={tier2Id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fbcfe8" />
          <stop offset="35%" stopColor="#ffeaf3" />
          <stop offset="78%" stopColor="#f9c8dd" />
          <stop offset="100%" stopColor="#eeaac8" />
        </linearGradient>
        <linearGradient id={dripId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f43f5e" />
          <stop offset="55%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#be123c" />
        </linearGradient>
        <radialGradient id={berryId} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ff6b7d" />
          <stop offset="50%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#9f1239" />
        </radialGradient>
        <linearGradient id={standId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#e7c675" />
          <stop offset="45%" stopColor="#fff3c4" />
          <stop offset="80%" stopColor="#dfb451" />
          <stop offset="100%" stopColor="#b88928" />
        </linearGradient>
        <linearGradient id={flameId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="42%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#f97316" />
        </linearGradient>
        <radialGradient id={haloId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.8" />
          <stop offset="55%" stopColor="#fdba74" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#fdba74" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={groundId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#d98996" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#d98996" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="250" cy="564" rx="160" ry="15" fill={`url(#${groundId})`} />

      {/* ── Gold Pedestal Cake Stand ─────────────────────────────────────── */}
      <g>
        <path d="M 220 492 L 280 492 L 268 544 L 318 558 C 322 560, 318 566, 250 566 C 182 566, 178 560, 182 558 L 232 544 Z" fill={`url(#${standId})`} />
        <ellipse cx="250" cy="488" rx="176" ry="22" fill="#fffaf5" stroke="#e2bb62" strokeWidth="4" />
        <ellipse cx="250" cy="492" rx="172" ry="18" fill="none" stroke="#c99732" strokeOpacity="0.35" strokeWidth="2" />
      </g>

      {/* ── Bottom Tier (Vanilla Cream Sponge + Berry Drip) ──────────────── */}
      <g>
        <path
          d="M 110 364 L 110 474 C 110 492, 390 492, 390 474 L 390 364 Z"
          fill={`url(#${tier1Id})`}
        />
        {/* Delicate jam filling stripe */}
        <path d="M 110 422 C 110 436, 390 436, 390 422 L 390 430 C 390 444, 110 444, 110 430 Z" fill="#fda4af" fillOpacity="0.55" />
        {/* Top ellipse of bottom tier */}
        <ellipse cx="250" cy="364" rx="140" ry="20" fill="#fff7f2" />
        {/* Glossy strawberry glaze drips on bottom tier */}
        <path
          d="M 110 364 C 110 382, 390 382, 390 364 L 390 390 C 380 390, 376 414, 368 414 C 358 414, 356 386, 344 386 C 332 386, 330 426, 318 426 C 306 426, 304 390, 290 390 C 276 390, 274 416, 262 416 C 250 416, 248 388, 234 388 C 220 388, 218 424, 206 424 C 194 424, 192 388, 178 388 C 164 388, 162 414, 150 414 C 138 414, 136 388, 124 388 C 116 388, 114 398, 110 394 Z"
          fill={`url(#${dripId})`}
        />
        {/* Piped cream pearls along base of bottom tier */}
        <g fill="#fffdf9" stroke="#f4d8cb" strokeWidth="1">
          {Array.from({ length: 15 }, (_, i) => {
            const t = i / 14;
            const px = 118 + t * 264;
            const py = 474 + Math.sin(t * Math.PI) * 14;
            return <circle key={i} cx={px} cy={py} r={10} />;
          })}
        </g>
      </g>

      {/* ── Top Tier (Blush Rose Sponge + Rich Berry Drip) ────────────────── */}
      <g>
        <path
          d="M 152 246 L 152 356 C 152 372, 348 372, 348 356 L 348 246 Z"
          fill={`url(#${tier2Id})`}
        />
        <ellipse cx="250" cy="246" rx="98" ry="17" fill="#fff4f8" />
        {/* Glossy berry drips on top tier */}
        <path
          d="M 152 246 C 152 262, 348 262, 348 246 L 348 274 C 338 274, 336 296, 326 296 C 316 296, 314 268, 302 268 C 290 268, 288 308, 276 308 C 264 308, 262 272, 248 272 C 234 272, 232 298, 220 298 C 208 298, 206 270, 192 270 C 178 270, 176 296, 166 296 C 158 296, 156 274, 152 274 Z"
          fill={`url(#${dripId})`}
        />
        {/* Whipped cream swirls around top tier crown */}
        <g fill="#fffdf9" stroke="#f5d5df" strokeWidth="1.2">
          {[168, 196, 224, 250, 276, 304, 332].map((cx, i) => (
            <path
              key={i}
              d={`M ${cx - 14} 248 C ${cx - 14} 234, ${cx + 14} 234, ${cx + 14} 248 C ${cx + 14} 256, ${cx - 14} 256, ${cx - 14} 248 Z`}
            />
          ))}
        </g>
      </g>

      {/* Colorful confetti sprinkles & gold dragees */}
      <g>
        {SPRINKLES.map((s, i) => (
          <rect
            key={i}
            x={s.x - 5}
            y={s.y - 2}
            width={10}
            height={4}
            rx={2}
            fill={s.c}
            transform={`rotate(${s.rot} ${s.x} ${s.y})`}
          />
        ))}
        {[154, 206, 250, 294, 346].map((cx, i) => (
          <circle key={i} cx={cx} cy={358 + (i === 2 ? 7 : 3)} r="3.4" fill="#facc15" />
        ))}
      </g>

      {/* ── Strawberries & Blueberries on Both Tiers ─────────────────────── */}
      <g>
        {/* Top crown strawberries */}
        <Strawberry x={180} y={232} scale={1.08} rot={-14} gradId={berryId} />
        <Strawberry x={250} y={228} scale={1.18} rot={2} gradId={berryId} />
        <Strawberry x={320} y={232} scale={1.08} rot={14} gradId={berryId} />
        <Blueberry x={214} y={244} r={7.2} />
        <Blueberry x={286} y={244} r={7.2} />

        {/* Bottom tier shoulder strawberries & blueberries */}
        <Strawberry x={132} y={350} scale={1.12} rot={-18} gradId={berryId} />
        <Strawberry x={166} y={362} scale={0.95} rot={8} gradId={berryId} />
        <Strawberry x={334} y={362} scale={0.95} rot={-8} gradId={berryId} />
        <Strawberry x={368} y={350} scale={1.12} rot={18} gradId={berryId} />
        <Blueberry x={118} y={368} r={6.8} />
        <Blueberry x={382} y={368} r={6.8} />
        <Blueberry x={228} y={368} r={7} />
        <Blueberry x={272} y={368} r={7} />
      </g>

      {/* ── 5 Striped Candles with Flickering Flames ─────────────────────── */}
      <g>
        {CANDLES.map((c, i) => (
          <g key={i}>
            {/* Candle body */}
            <rect x={c.x - 5.5} y={c.topY} width={11} height={c.h} rx={4} fill={c.fill} />
            {/* Diagonal festive stripes */}
            <g stroke={c.stripe} strokeWidth="2.5" strokeLinecap="round" opacity="0.85">
              <line x1={c.x - 4} y1={c.topY + 14} x2={c.x + 4} y2={c.topY + 8} />
              <line x1={c.x - 4} y1={c.topY + 30} x2={c.x + 4} y2={c.topY + 24} />
              <line x1={c.x - 4} y1={c.topY + 46} x2={c.x + 4} y2={c.topY + 40} />
            </g>
            {/* Wick */}
            <line x1={c.x} y1={c.topY} x2={c.x} y2={c.topY - 7} stroke="#44322a" strokeWidth="2" strokeLinecap="round" />
            {/* Flickering flame + warm glow */}
            <g
              transform={`translate(${c.x} ${c.topY - 8})`}
            >
              <g
                className="candle-flame"
                style={{ '--dur': `${c.dur}s`, '--delay': `${c.delay}s` } as React.CSSProperties}
              >
                <circle cx="0" cy="-12" r="24" fill={`url(#${haloId})`} />
                <path
                  d="M 0 -28 C 9 -18, 10 -6, 0 0 C -10 -6, -9 -18, 0 -28 Z"
                  fill={`url(#${flameId})`}
                />
                <path
                  d="M 0 -17 C 4.5 -11, 4.5 -4, 0 -1 C -4.5 -4, -4.5 -11, 0 -17 Z"
                  fill="#ffffff"
                  fillOpacity="0.88"
                />
              </g>
            </g>
          </g>
        ))}
      </g>

      {/* Twinkling celebration sparkles */}
      <g fill="#f2c14e">
        {SPARKLES.map((sp, i) => (
          <g key={i} transform={`translate(${sp.x} ${sp.y})`}>
            <path
              className="sparkle-twinkle"
              style={{ '--dur': `${sp.dur}s`, '--delay': `${sp.delay}s` } as React.CSSProperties}
              d={`M 0 ${-sp.s} Q 1 -1 ${sp.s} 0 Q 1 1 0 ${sp.s} Q -1 1 ${-sp.s} 0 Q -1 -1 0 ${-sp.s} Z`}
            />
          </g>
        ))}
      </g>
    </svg>
  );
}
