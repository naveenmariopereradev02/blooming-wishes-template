/**
 * Scene 3 (Christmas preset) – Light-green Christmas Tree with blinking light bulbs & gifts under the tree.
 * Matches BloomTree's 500×600 viewBox so desktop/mobile & live preview layouts align seamlessly.
 */
import { useReducedMotion } from 'framer-motion';
import { useEffect, useId } from 'react';

const VB_W = 500;
const VB_H = 600;
const REVEAL_MS = 2200;

interface BulbSpec {
  x: number;
  y: number;
  color: string;
  glow: string;
  r: number;
  rot: number;
  dur: number;
  delay: number;
}

const BULBS: BulbSpec[] = [
  // Tier 1 (top)
  { x: 232, y: 152, color: '#fde047', glow: '#fef08a', r: 6.5, rot: -14, dur: 1.5, delay: -0.2 },
  { x: 252, y: 162, color: '#ff5a6e', glow: '#fda4af', r: 6.8, rot: 4, dur: 1.9, delay: -1.1 },
  { x: 270, y: 151, color: '#60d5ff', glow: '#bae6fd', r: 6.5, rot: 16, dur: 1.7, delay: -0.6 },

  // Tier 2
  { x: 196, y: 224, color: '#ff5a6e', glow: '#fda4af', r: 7.2, rot: -18, dur: 1.8, delay: -0.9 },
  { x: 222, y: 238, color: '#fde047', glow: '#fef08a', r: 7.4, rot: -8, dur: 1.4, delay: -0.3 },
  { x: 251, y: 245, color: '#fffbeb', glow: '#fef3c7', r: 7.2, rot: 0, dur: 2.1, delay: -1.4 },
  { x: 280, y: 236, color: '#fb923c', glow: '#fed7aa', r: 7.4, rot: 10, dur: 1.6, delay: -0.5 },
  { x: 304, y: 222, color: '#60d5ff', glow: '#bae6fd', r: 7.2, rot: 18, dur: 2.0, delay: -1.6 },

  // Tier 3
  { x: 166, y: 306, color: '#fde047', glow: '#fef08a', r: 7.6, rot: -18, dur: 1.7, delay: -1.2 },
  { x: 198, y: 322, color: '#60d5ff', glow: '#bae6fd', r: 7.8, rot: -10, dur: 1.5, delay: -0.4 },
  { x: 232, y: 332, color: '#ff5a6e', glow: '#fda4af', r: 8.0, rot: -3, dur: 2.2, delay: -1.7 },
  { x: 268, y: 331, color: '#fde047', glow: '#fef08a', r: 8.0, rot: 5, dur: 1.45, delay: -0.8 },
  { x: 302, y: 320, color: '#f472b6', glow: '#fbcfe8', r: 7.8, rot: 12, dur: 1.95, delay: -0.1 },
  { x: 334, y: 304, color: '#fb923c', glow: '#fed7aa', r: 7.6, rot: 20, dur: 1.6, delay: -1.3 },

  // Tier 4
  { x: 136, y: 392, color: '#ff5a6e', glow: '#fda4af', r: 8.0, rot: -20, dur: 1.9, delay: -0.5 },
  { x: 172, y: 409, color: '#fb923c', glow: '#fed7aa', r: 8.2, rot: -12, dur: 1.5, delay: -1.4 },
  { x: 210, y: 420, color: '#fde047', glow: '#fef08a', r: 8.4, rot: -4, dur: 2.1, delay: -0.2 },
  { x: 250, y: 424, color: '#60d5ff', glow: '#bae6fd', r: 8.4, rot: 0, dur: 1.4, delay: -0.9 },
  { x: 290, y: 419, color: '#ff5a6e', glow: '#fda4af', r: 8.4, rot: 6, dur: 1.85, delay: -1.6 },
  { x: 328, y: 408, color: '#fffbeb', glow: '#fef3c7', r: 8.2, rot: 13, dur: 1.6, delay: -0.7 },
  { x: 364, y: 391, color: '#fde047', glow: '#fef08a', r: 8.0, rot: 20, dur: 2.0, delay: -1.1 },

  // Tier 5 (lower skirt lights)
  { x: 112, y: 472, color: '#60d5ff', glow: '#bae6fd', r: 8.2, rot: -18, dur: 1.65, delay: -0.8 },
  { x: 162, y: 486, color: '#fde047', glow: '#fef08a', r: 8.4, rot: -8, dur: 1.95, delay: -0.1 },
  { x: 218, y: 492, color: '#f472b6', glow: '#fbcfe8', r: 8.4, rot: -2, dur: 1.5, delay: -1.3 },
  { x: 282, y: 492, color: '#fb923c', glow: '#fed7aa', r: 8.4, rot: 4, dur: 2.05, delay: -0.6 },
  { x: 338, y: 485, color: '#ff5a6e', glow: '#fda4af', r: 8.4, rot: 10, dur: 1.45, delay: -1.5 },
  { x: 388, y: 470, color: '#fde047', glow: '#fef08a', r: 8.2, rot: 18, dur: 1.8, delay: -0.3 },
];

const BAUBLES = [
  { x: 250, y: 194, r: 8, fill: '#e11d48' },
  { x: 204, y: 278, r: 9, fill: '#f59e0b' },
  { x: 294, y: 280, r: 8.5, fill: '#e11d48' },
  { x: 248, y: 368, r: 9.5, fill: '#f59e0b' },
  { x: 164, y: 360, r: 8.5, fill: '#f43f5e' },
  { x: 336, y: 358, r: 8.5, fill: '#38bdf8' },
  { x: 192, y: 452, r: 9.5, fill: '#e11d48' },
  { x: 310, y: 452, r: 9.5, fill: '#f59e0b' },
];

interface GiftSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  box: string;
  lid: string;
  ribbon: string;
  delay: number;
}

const GIFTS: GiftSpec[] = [
  { x: 108, y: 526, w: 50, h: 46, box: '#f472b6', lid: '#f9a8d4', ribbon: '#facc15', delay: 0.75 },
  { x: 152, y: 506, w: 66, h: 68, box: '#dc2626', lid: '#ef4444', ribbon: '#fde047', delay: 0.9 },
  { x: 222, y: 522, w: 58, h: 52, box: '#f59e0b', lid: '#fbbf24', ribbon: '#b91c1c', delay: 1.05 },
  { x: 284, y: 504, w: 72, h: 70, box: '#16a34a', lid: '#22c55e', ribbon: '#ef4444', delay: 1.15 },
  { x: 350, y: 528, w: 48, h: 46, box: '#38bdf8', lid: '#7dd3fc', ribbon: '#ffffff', delay: 1.25 },
];

const GARLANDS = [
  { d: 'M 218 148 Q 250 174 282 148', delay: 0.45 },
  { d: 'M 184 218 Q 250 258 316 218', delay: 0.6 },
  { d: 'M 152 300 Q 250 348 348 300', delay: 0.75 },
  { d: 'M 122 386 Q 250 440 378 386', delay: 0.9 },
  { d: 'M 98 466 Q 250 510 402 466', delay: 1.05 },
];

interface Props {
  onBloomed: () => void;
  className?: string;
  instant?: boolean;
}

export default function ChristmasTree({ onBloomed, className, instant = false }: Props) {
  const reduced = useReducedMotion();
  const uid = useId();
  const skipAnim = !!reduced || instant;

  const foliageTopId = `${uid}-foliage-top`;
  const foliageMidId = `${uid}-foliage-mid`;
  const foliageBaseId = `${uid}-foliage-base`;
  const trunkId = `${uid}-trunk`;
  const starId = `${uid}-star`;
  const starHaloId = `${uid}-star-halo`;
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
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      className={className}
      style={{ transform: 'translateZ(0)', contain: 'layout paint style' }}
      role="img"
      aria-label="A light-green Christmas tree decorated with blinking light bulbs, a golden star, and wrapped gifts underneath"
    >
      <defs>
        {/* Fresh light-green evergreen gradients */}
        <linearGradient id={foliageTopId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c4f9ce" />
          <stop offset="50%" stopColor="#7ee89c" />
          <stop offset="100%" stopColor="#48c774" />
        </linearGradient>
        <linearGradient id={foliageMidId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b0f5be" />
          <stop offset="55%" stopColor="#6ce08e" />
          <stop offset="100%" stopColor="#3bb768" />
        </linearGradient>
        <linearGradient id={foliageBaseId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#99efb0" />
          <stop offset="55%" stopColor="#58d682" />
          <stop offset="100%" stopColor="#2ea85d" />
        </linearGradient>

        <linearGradient id={trunkId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6b3e26" />
          <stop offset="48%" stopColor="#9c623d" />
          <stop offset="100%" stopColor="#5d341f" />
        </linearGradient>

        <linearGradient id={starId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff9c4" />
          <stop offset="45%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#eab308" />
        </linearGradient>

        <radialGradient id={starHaloId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.85" />
          <stop offset="55%" stopColor="#fef08a" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={groundId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#74c69d" stopOpacity="0.38" />
          <stop offset="70%" stopColor="#b7e4c7" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#b7e4c7" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft ground shadow beneath tree & gifts */}
      <ellipse cx="250" cy="574" rx="185" ry="16" fill={`url(#${groundId})`} />

      {/* Warm tapered wooden trunk */}
      <path
        d="M 232 480 L 268 480 L 274 562 Q 250 570 226 562 Z"
        fill={`url(#${trunkId})`}
      />

      {/* ── Light-Green Layered Christmas Tree Boughs (bottom → top) ──────── */}
      <g stroke="#2c9a55" strokeOpacity="0.22" strokeWidth="1.5" strokeLinejoin="round">
        {/* Tier 5 (widest base) */}
        <path
          d="M 250 352 C 316 392, 376 440, 418 482 C 392 496, 366 496, 344 486 C 322 504, 286 508, 250 498 C 214 508, 178 504, 156 486 C 134 496, 108 496, 82 482 C 124 440, 184 392, 250 352 Z"
          fill={`url(#${foliageBaseId})`}
        />
        {/* Tier 4 */}
        <path
          d="M 250 278 C 306 314, 358 358, 392 400 C 368 414, 342 414, 322 405 C 300 422, 274 426, 250 418 C 226 426, 200 422, 178 405 C 158 414, 132 414, 108 400 C 142 358, 194 314, 250 278 Z"
          fill={`url(#${foliageMidId})`}
        />
        {/* Tier 3 */}
        <path
          d="M 250 206 C 296 238, 336 278, 364 316 C 342 329, 320 329, 302 320 C 284 334, 266 338, 250 331 C 234 338, 216 334, 198 320 C 180 329, 158 329, 136 316 C 164 278, 204 238, 250 206 Z"
          fill={`url(#${foliageMidId})`}
        />
        {/* Tier 2 */}
        <path
          d="M 250 138 C 286 168, 314 202, 334 234 C 314 246, 294 246, 278 238 C 266 248, 258 250, 250 245 C 242 250, 234 248, 222 238 C 206 246, 186 246, 166 234 C 186 202, 214 168, 250 138 Z"
          fill={`url(#${foliageTopId})`}
        />
        {/* Tier 1 (crown) */}
        <path
          d="M 250 84 C 274 112, 292 140, 304 164 C 288 174, 270 174, 250 166 C 230 174, 212 174, 196 164 C 208 140, 226 112, 250 84 Z"
          fill={`url(#${foliageTopId})`}
        />
      </g>

      {/* Delicate sunlit light-green frond highlights */}
      <g fill="none" stroke="#e2fce8" strokeOpacity="0.55" strokeWidth="2.4" strokeLinecap="round">
        <path d="M 244 108 Q 228 134 212 154" />
        <path d="M 242 166 Q 214 198 186 224" />
        <path d="M 240 236 Q 198 274 158 306" />
        <path d="M 238 310 Q 186 352 132 390" />
        <path d="M 236 386 Q 174 432 108 470" />
      </g>

      {/* Sweeping golden fairy-light wires */}
      <g fill="none" stroke="#f5d061" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.82">
        {GARLANDS.map((g, i) => (
          <path
            key={i}
            d={g.d}
            pathLength={1}
            className={skipAnim ? undefined : 'draw-stroke'}
            style={
              skipAnim
                ? undefined
                : ({ '--delay': `${g.delay}s`, '--dur': '0.7s' } as React.CSSProperties)
            }
          />
        ))}
      </g>

      {/* Glossy Christmas baubles */}
      <g>
        {BAUBLES.map((b, i) => (
          <g key={i} transform={`translate(${b.x} ${b.y})`}>
            <rect x={-2.2} y={-b.r - 2.5} width={4.4} height={3.5} rx={1} fill="#eab308" />
            <circle r={b.r} fill={b.fill} />
            <ellipse cx={-b.r * 0.3} cy={-b.r * 0.3} rx={b.r * 0.28} ry={b.r * 0.18} fill="#ffffff" fillOpacity="0.65" transform="rotate(-25)" />
          </g>
        ))}
      </g>

      {/* ── Blinking Christmas Light Bulbs ────────────────────────────────── */}
      <g>
        {BULBS.map((b, i) => (
          <g key={i} transform={`translate(${b.x} ${b.y}) rotate(${b.rot})`}>
            {/* Tiny dark brass socket */}
            <rect x={-2.4} y={-b.r - 3} width={4.8} height={4} rx={1.2} fill="#3f5246" />
            {/* Blinking glow halo + bulb */}
            <g
              className="xmas-bulb"
              style={
                {
                  '--dur': `${b.dur}s`,
                  '--delay': `${b.delay}s`,
                } as React.CSSProperties
              }
            >
              {/* Warm outer light halo */}
              <circle r={b.r * 2.25} fill={b.glow} fillOpacity="0.38" />
              <circle r={b.r * 1.45} fill={b.glow} fillOpacity="0.55" />
              {/* Teardrop glass bulb */}
              <path
                d={`M 0 ${-b.r} C ${b.r * 0.95} ${-b.r * 0.55}, ${b.r * 0.95} ${b.r * 0.85}, 0 ${b.r * 1.15} C ${-b.r * 0.95} ${b.r * 0.85}, ${-b.r * 0.95} ${-b.r * 0.55}, 0 ${-b.r} Z`}
                fill={b.color}
              />
              {/* Bright filament / specular highlight */}
              <ellipse
                cx={-b.r * 0.24}
                cy={-b.r * 0.1}
                rx={b.r * 0.22}
                ry={b.r * 0.42}
                fill="#ffffff"
                fillOpacity="0.82"
              />
            </g>
          </g>
        ))}
      </g>

      {/* ── Shining Golden Star Topper ────────────────────────────────────── */}
      <g transform="translate(250 74)">
        <g className="xmas-star">
          <circle r="38" fill={`url(#${starHaloId})`} />
          <path
            d="M 0 -28 L 7.6 -9.4 L 27.6 -8.4 L 11.8 4 L 17.2 23.4 L 0 12.2 L -17.2 23.4 L -11.8 4 L -27.6 -8.4 L -7.6 -9.4 Z"
            fill={`url(#${starId})`}
            stroke="#ca8a04"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <circle cx="-4" cy="-6" r="4" fill="#ffffff" fillOpacity="0.7" />
        </g>
      </g>

      {/* ── Wrapped Gifts Under the Tree ──────────────────────────────────── */}
      <g>
        {GIFTS.map((g, i) => {
          const cx = g.x + g.w / 2;
          const lidH = Math.max(10, Math.round(g.h * 0.22));
          return (
            <g
              key={i}
              className={skipAnim ? undefined : 'xmas-gift'}
              style={skipAnim ? undefined : ({ '--delay': `${g.delay}s` } as React.CSSProperties)}
            >
              {/* Soft shadow under box */}
              <ellipse cx={cx} cy={g.y + g.h + 2} rx={g.w * 0.52} ry={5} fill="#14532d" fillOpacity="0.16" />
              {/* Box body */}
              <rect x={g.x} y={g.y + lidH - 2} width={g.w} height={g.h - lidH + 2} rx={5} fill={g.box} />
              {/* Vertical ribbon */}
              <rect x={cx - 5.5} y={g.y + lidH - 2} width={11} height={g.h - lidH + 2} fill={g.ribbon} />
              {/* Horizontal ribbon */}
              <rect x={g.x} y={g.y + g.h * 0.54} width={g.w} height={9} fill={g.ribbon} fillOpacity="0.92" />
              {/* Box lid */}
              <rect x={g.x - 3} y={g.y} width={g.w + 6} height={lidH} rx={4} fill={g.lid} />
              {/* Lid center ribbon */}
              <rect x={cx - 5.5} y={g.y} width={11} height={lidH} fill={g.ribbon} />
              {/* Ribbon bow loops */}
              <path
                d={`M ${cx} ${g.y + 1} C ${cx - 16} ${g.y - 16}, ${cx - 22} ${g.y - 1}, ${cx - 3} ${g.y + 1} Z`}
                fill={g.ribbon}
              />
              <path
                d={`M ${cx} ${g.y + 1} C ${cx + 16} ${g.y - 16}, ${cx + 22} ${g.y - 1}, ${cx + 3} ${g.y + 1} Z`}
                fill={g.ribbon}
              />
              <circle cx={cx} cy={g.y} r="3.8" fill={g.ribbon} stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1" />
              {/* Subtle glossy edge highlight */}
              <rect x={g.x + 4} y={g.y + lidH + 4} width={4} height={g.h - lidH - 10} rx={2} fill="#ffffff" fillOpacity="0.22" />
            </g>
          );
        })}
      </g>
    </svg>
  );
}
