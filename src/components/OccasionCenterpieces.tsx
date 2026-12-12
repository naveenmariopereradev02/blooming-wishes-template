/**
 * Scene 3 occasion-specific animated SVG centerpieces (500×600 viewBox):
 *  - GraduationCenterpiece: Mortarboard cap with swinging gold tassel, diploma scroll & laurel wreath
 *  - AnniversaryCenterpiece: Intertwined gold & rose-gold wedding rings with sparkling diamond & floral halo
 *  - ValentinesCenterpiece: Ribbon-wrapped velvet rose bouquet with floating glossy hearts
 */
import { useReducedMotion } from 'framer-motion';
import { useEffect, useId } from 'react';

const REVEAL_MS = 1600;

export interface CenterpieceProps {
  onBloomed: () => void;
  className?: string;
  instant?: boolean;
}

function useAutoBloom(onBloomed: () => void, instant: boolean) {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (instant) {
      onBloomed();
      return;
    }
    const id = window.setTimeout(onBloomed, reduced ? 500 : REVEAL_MS);
    return () => window.clearTimeout(id);
  }, [onBloomed, reduced, instant]);
}

function Sparkle({ x, y, s, dur, delay, fill = '#f2c14e' }: { x: number; y: number; s: number; dur: number; delay: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        className="sparkle-twinkle"
        style={{ '--dur': `${dur}s`, '--delay': `${delay}s` } as React.CSSProperties}
        fill={fill}
        d={`M 0 ${-s} Q 1 -1 ${s} 0 Q 1 1 0 ${s} Q -1 1 ${-s} 0 Q -1 -1 0 ${-s} Z`}
      />
    </g>
  );
}

/* ─────────────────────────── 1. GRADUATION 🎓 ─────────────────────────── */

const LAUREL_ANGLES = [-68, -50, -32, -14, 4, 22, 40, 58];

export function GraduationCenterpiece({ onBloomed, className, instant = false }: CenterpieceProps) {
  useAutoBloom(onBloomed, instant);
  const uid = useId();
  const capTopId = `${uid}-cap-top`;
  const capBaseId = `${uid}-cap-base`;
  const goldId = `${uid}-gold`;
  const scrollId = `${uid}-scroll`;
  const groundId = `${uid}-ground`;

  return (
    <svg
      viewBox="0 0 500 600"
      className={className}
      style={{ transform: 'translateZ(0)', contain: 'layout paint style' }}
      role="img"
      aria-label="A graduation cap with swinging gold tassel, rolled diploma with emerald ribbon, and golden laurel wreath"
    >
      <defs>
        <linearGradient id={capTopId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2a5c4d" />
          <stop offset="55%" stopColor="#173e33" />
          <stop offset="100%" stopColor="#0d2921" />
        </linearGradient>
        <linearGradient id={capBaseId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#13342a" />
          <stop offset="50%" stopColor="#245344" />
          <stop offset="100%" stopColor="#0f2b22" />
        </linearGradient>
        <linearGradient id={goldId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#b47b16" />
        </linearGradient>
        <linearGradient id={scrollId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffdf7" />
          <stop offset="65%" stopColor="#f8edd8" />
          <stop offset="100%" stopColor="#e8d4b2" />
        </linearGradient>
        <radialGradient id={groundId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1f7a5c" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#1f7a5c" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="250" cy="542" rx="150" ry="14" fill={`url(#${groundId})`} />

      {/* Golden Laurel Wreath */}
      <g fill="none" stroke={`url(#${goldId})`} strokeWidth="3.2" strokeLinecap="round">
        <path d="M 192 496 C 92 438, 66 284, 134 176" />
        <path d="M 308 496 C 408 438, 434 284, 366 176" />
      </g>
      <g fill={`url(#${goldId})`} fillOpacity="0.88">
        {LAUREL_ANGLES.map((deg, i) => {
          const rad = ((deg + 180) * Math.PI) / 180;
          const lx = 250 + Math.cos(rad) * 168;
          const ly = 328 + Math.sin(rad) * 168;
          const rx = 250 - Math.cos(rad) * 168;
          return (
            <g key={i}>
              <ellipse cx={lx} cy={ly} rx="14" ry="6" transform={`rotate(${deg - 28} ${lx} ${ly})`} />
              <ellipse cx={rx} cy={ly} rx="14" ry="6" transform={`rotate(${-deg + 28} ${rx} ${ly})`} />
            </g>
          );
        })}
      </g>

      {/* Mortarboard Graduation Cap */}
      <g transform="translate(250 250) rotate(-6)">
        {/* Skullcap */}
        <path d="M -88 18 L -80 86 C -54 114, 54 114, 80 86 L 88 18 Z" fill={`url(#${capBaseId})`} />
        <path d="M -80 74 C -48 100, 48 100, 80 74" fill="none" stroke={`url(#${goldId})`} strokeWidth="4" />
        {/* Diamond mortarboard top */}
        <path
          d="M 0 -64 L 154 -2 L 0 58 L -154 -2 Z"
          fill={`url(#${capTopId})`}
          stroke="#3b7a66"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M -146 -2 L 0 52 L 146 -2" fill="none" stroke={`url(#${goldId})`} strokeOpacity="0.55" strokeWidth="2.4" />
        {/* Center gold button */}
        <circle cx="0" cy="-2" r="9" fill={`url(#${goldId})`} />
        {/* Cord across board */}
        <path d="M 0 -2 Q 66 2 114 24" fill="none" stroke={`url(#${goldId})`} strokeWidth="4.5" strokeLinecap="round" />
        {/* Swinging Gold Tassel */}
        <g transform="translate(114 24)">
          <g className="animate-sway">
            <line x1="0" y1="0" x2="0" y2="76" stroke={`url(#${goldId})`} strokeWidth="5" strokeLinecap="round" />
            <rect x="-7" y="70" width="14" height="10" rx="4" fill="#ca8a04" />
            <path d="M -9 78 L 9 78 L 14 126 C 5 130, -5 130, -14 126 Z" fill={`url(#${goldId})`} />
            <g stroke="#b47b16" strokeWidth="1.2" opacity="0.55">
              <line x1="-5" y1="82" x2="-7" y2="124" />
              <line x1="0" y1="82" x2="0" y2="126" />
              <line x1="5" y1="82" x2="7" y2="124" />
            </g>
          </g>
        </g>
      </g>

      {/* Rolled Diploma Scroll with Emerald Ribbon */}
      <g transform="translate(250 448) rotate(-4)">
        <rect x="-126" y="-28" width="252" height="56" rx="22" fill={`url(#${scrollId})`} stroke="#d8c098" strokeWidth="2" />
        {/* Rolled ends */}
        <ellipse cx="-122" cy="0" rx="12" ry="28" fill="#efe0c3" stroke="#d8c098" strokeWidth="2" />
        <ellipse cx="-122" cy="0" rx="5" ry="14" fill="#c7ab7c" />
        <ellipse cx="122" cy="0" rx="12" ry="28" fill="#fff9ee" stroke="#d8c098" strokeWidth="2" />
        {/* Satin emerald ribbon + tails */}
        <path d="M -18 24 L -34 66 L -14 56 L -4 68 L 4 24 Z" fill="#15803d" />
        <path d="M 18 24 L 34 66 L 14 56 L 4 68 L -4 24 Z" fill="#1f7a5c" />
        <rect x="-15" y="-30" width="30" height="60" rx="4" fill="#1f7a5c" />
        <rect x="-15" y="-30" width="30" height="60" rx="4" fill="none" stroke={`url(#${goldId})`} strokeWidth="2" />
        {/* Gold wax seal */}
        <circle cx="0" cy="0" r="15" fill={`url(#${goldId})`} stroke="#92610c" strokeWidth="1.5" />
        <path d="M 0 -8 L 2.2 -2.4 L 8 -2 L 3.4 1.6 L 5 7.4 L 0 4 L -5 7.4 L -3.4 1.6 L -8 -2 L -2.2 -2.4 Z" fill="#fffbeb" />
      </g>

      {/* Twinkling Gold Stars */}
      <Sparkle x={128} y={136} s={15} dur={1.9} delay={-0.3} />
      <Sparkle x={372} y={128} s={17} dur={2.2} delay={-1.1} />
      <Sparkle x={250} y={96} s={14} dur={1.7} delay={-0.6} />
      <Sparkle x={92} y={320} s={11} dur={2.3} delay={-1.4} />
      <Sparkle x={410} y={306} s={12} dur={1.8} delay={-0.8} />
    </svg>
  );
}

/* ─────────────────────────── 2. ANNIVERSARY 💍 ─────────────────────────── */

export function AnniversaryCenterpiece({ onBloomed, className, instant = false }: CenterpieceProps) {
  useAutoBloom(onBloomed, instant);
  const uid = useId();
  const goldRingId = `${uid}-gold-ring`;
  const roseRingId = `${uid}-rose-ring`;
  const diamondId = `${uid}-diamond`;
  const haloId = `${uid}-halo`;
  const groundId = `${uid}-ground`;

  return (
    <svg
      viewBox="0 0 500 600"
      className={className}
      style={{ transform: 'translateZ(0)', contain: 'layout paint style' }}
      role="img"
      aria-label="Two intertwined gold and rose-gold anniversary rings with a sparkling diamond solitaire and lavender floral wreath"
    >
      <defs>
        <linearGradient id={goldRingId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff7cc" />
          <stop offset="35%" stopColor="#f5c95c" />
          <stop offset="70%" stopColor="#d99b26" />
          <stop offset="100%" stopColor="#fff0a8" />
        </linearGradient>
        <linearGradient id={roseRingId} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffe4ec" />
          <stop offset="38%" stopColor="#f2a2b8" />
          <stop offset="72%" stopColor="#c76885" />
          <stop offset="100%" stopColor="#fbd5e0" />
        </linearGradient>
        <linearGradient id={diamondId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#e0f2fe" />
          <stop offset="80%" stopColor="#c084fc" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#ffffff" />
        </linearGradient>
        <radialGradient id={haloId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e9d5ff" stopOpacity="0.65" />
          <stop offset="55%" stopColor="#fbcfe8" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#fbcfe8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={groundId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#9333ea" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#9333ea" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft luminous lavender aura */}
      <circle cx="250" cy="316" r="190" fill={`url(#${haloId})`} />
      <ellipse cx="250" cy="534" rx="154" ry="14" fill={`url(#${groundId})`} />

      {/* Delicate Floral Botanical Wreath */}
      <circle cx="250" cy="316" r="176" fill="none" stroke="#d8b4fe" strokeWidth="2.5" strokeDasharray="6 6" opacity="0.7" />
      <circle cx="250" cy="316" r="168" fill="none" stroke="#e9b949" strokeWidth="1.6" opacity="0.55" />

      {/* Soft Lavender & Blush Blossoms around lower arch */}
      {[
        { x: 118, y: 422, c: '#c084fc', s: 1.1 },
        { x: 156, y: 462, c: '#f472b6', s: 1.25 },
        { x: 250, y: 492, c: '#e879f9', s: 1.3 },
        { x: 344, y: 462, c: '#f472b6', s: 1.25 },
        { x: 382, y: 422, c: '#c084fc', s: 1.1 },
      ].map((fl, i) => (
        <g key={i} transform={`translate(${fl.x} ${fl.y}) scale(${fl.s})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy="-10" rx="7" ry="11" fill={fl.c} fillOpacity="0.88" transform={`rotate(${a})`} />
          ))}
          <circle r="5.5" fill="#fde047" />
        </g>
      ))}

      {/* Intertwined Wedding Rings */}
      {/* Back arc of left gold ring */}
      <circle cx="204" cy="336" r="96" fill="none" stroke={`url(#${goldRingId})`} strokeWidth="22" />
      <circle cx="204" cy="336" r="96" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="4" />

      {/* Right rose-gold ring */}
      <circle cx="296" cy="336" r="96" fill="none" stroke={`url(#${roseRingId})`} strokeWidth="22" />
      <circle cx="296" cy="336" r="96" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="4" />

      {/* Front interlocking overlap of gold ring over rose-gold ring (bottom crossing) */}
      <path
        d="M 204 432 A 96 96 0 0 0 286 385"
        fill="none"
        stroke={`url(#${goldRingId})`}
        strokeWidth="22"
        strokeLinecap="round"
      />
      <path
        d="M 204 432 A 96 96 0 0 0 286 385"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.45"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Sparkling Diamond Solitaire Crown */}
      <g transform="translate(296 226)">
        {/* Gold prongs */}
        <path d="M -22 14 L -28 -6 L 28 -6 L 22 14 Z" fill={`url(#${goldRingId})`} />
        {/* Faceted diamond */}
        <polygon points="0,-42 36,-10 0,16 -36,-10" fill={`url(#${diamondId})`} stroke="#93c5fd" strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points="-20,-42 20,-42 36,-10 -36,-10" fill="#ffffff" fillOpacity="0.72" />
        <line x1="-20" y1="-42" x2="-12" y2="-10" stroke="#a855f7" strokeOpacity="0.35" strokeWidth="1.4" />
        <line x1="20" y1="-42" x2="12" y2="-10" stroke="#a855f7" strokeOpacity="0.35" strokeWidth="1.4" />
        <line x1="-12" y1="-10" x2="0" y2="16" stroke="#a855f7" strokeOpacity="0.35" strokeWidth="1.4" />
        <line x1="12" y1="-10" x2="0" y2="16" stroke="#a855f7" strokeOpacity="0.35" strokeWidth="1.4" />
      </g>

      {/* Floating Glossy Heart & Diamond Sparkles */}
      <g transform="translate(250 132)">
        <use href="#heart-pink" x="-22" y="-22" width="44" height="44" />
      </g>
      <Sparkle x={296} y={168} s={19} dur={1.6} delay={-0.2} fill="#ffffff" />
      <Sparkle x={346} y={208} s={14} dur={2.0} delay={-0.9} fill="#fde047" />
      <Sparkle x={150} y={232} s={13} dur={2.2} delay={-0.5} fill="#fde047" />
      <Sparkle x={392} y={322} s={11} dur={1.8} delay={-1.3} fill="#e879f9" />
      <Sparkle x={108} y={336} s={12} dur={2.1} delay={-0.7} fill="#e879f9" />
    </svg>
  );
}

/* ─────────────────────────── 3. VALENTINE'S 💘 ─────────────────────────── */

function RoseBloom({ x, y, r = 34, outer, inner, core }: { x: number; y: number; r?: number; outer: string; inner: string; core: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* Outer lush petals */}
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <ellipse key={a} cx="0" cy={-r * 0.42} rx={r * 0.56} ry={r * 0.46} fill={outer} transform={`rotate(${a})`} />
      ))}
      {/* Mid petals */}
      {[30, 102, 174, 246, 318].map((a) => (
        <ellipse key={a} cx="0" cy={-r * 0.28} rx={r * 0.44} ry={r * 0.36} fill={inner} transform={`rotate(${a})`} />
      ))}
      {/* Inner spiral core */}
      <circle r={r * 0.34} fill={core} />
      <path
        d={`M ${-r * 0.16} 0 C ${-r * 0.16} ${-r * 0.22}, ${r * 0.2} ${-r * 0.2}, ${r * 0.16} ${r * 0.04} C ${r * 0.12} ${r * 0.2}, ${-r * 0.1} ${r * 0.18}, ${-r * 0.06} 0`}
        fill="none"
        stroke="#ffe4e6"
        strokeOpacity="0.65"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </g>
  );
}

export function ValentinesCenterpiece({ onBloomed, className, instant = false }: CenterpieceProps) {
  useAutoBloom(onBloomed, instant);
  const uid = useId();
  const wrapId = `${uid}-wrap`;
  const wrapInnerId = `${uid}-wrap-in`;
  const ribbonId = `${uid}-ribbon`;
  const groundId = `${uid}-ground`;

  return (
    <svg
      viewBox="0 0 500 600"
      className={className}
      style={{ transform: 'translateZ(0)', contain: 'layout paint style' }}
      role="img"
      aria-label="A romantic bouquet of red and blush roses wrapped in blush paper with a crimson bow and floating glossy hearts"
    >
      <defs>
        <linearGradient id={wrapId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff5f7" />
          <stop offset="50%" stopColor="#fde2e8" />
          <stop offset="100%" stopColor="#f5c2cf" />
        </linearGradient>
        <linearGradient id={wrapInnerId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f9d2dc" />
          <stop offset="100%" stopColor="#e8a7b8" />
        </linearGradient>
        <linearGradient id={ribbonId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f43f5e" />
          <stop offset="55%" stopColor="#be123c" />
          <stop offset="100%" stopColor="#881337" />
        </linearGradient>
        <radialGradient id={groundId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e11d48" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#e11d48" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="250" cy="560" rx="135" ry="13" fill={`url(#${groundId})`} />

      {/* Back blush wrapping paper collar */}
      <path d="M 110 264 L 250 198 L 390 264 L 316 426 L 184 426 Z" fill={`url(#${wrapInnerId})`} />

      {/* Eucalyptus & Rose Foliage */}
      <g fill="#4d9e6f">
        <ellipse cx="144" cy="242" rx="34" ry="15" transform="rotate(-38 144 242)" />
        <ellipse cx="356" cy="242" rx="34" ry="15" transform="rotate(38 356 242)" />
        <ellipse cx="126" cy="306" rx="32" ry="14" transform="rotate(-18 126 306)" fill="#65b787" />
        <ellipse cx="374" cy="306" rx="32" ry="14" transform="rotate(18 374 306)" fill="#65b787" />
        <ellipse cx="204" cy="202" rx="28" ry="12" transform="rotate(-62 204 202)" fill="#65b787" />
        <ellipse cx="296" cy="202" rx="28" ry="12" transform="rotate(62 296 202)" fill="#65b787" />
      </g>

      {/* Lush Cluster of 7 Velvet Roses */}
      <RoseBloom x={250} y={224} r={40} outer="#e11d48" inner="#be123c" core="#881337" />
      <RoseBloom x={182} y={262} r={37} outer="#fb7185" inner="#f43f5e" core="#be123c" />
      <RoseBloom x={318} y={262} r={37} outer="#fb7185" inner="#f43f5e" core="#be123c" />
      <RoseBloom x={154} y={322} r={34} outer="#e11d48" inner="#be123c" core="#881337" />
      <RoseBloom x={346} y={322} r={34} outer="#e11d48" inner="#be123c" core="#881337" />
      <RoseBloom x={218} y={316} r={38} outer="#f43f5e" inner="#e11d48" core="#9f1239" />
      <RoseBloom x={284} y={316} r={38} outer="#fda4af" inner="#fb7185" core="#e11d48" />

      {/* Delicate Baby's Breath Dots */}
      <g fill="#ffffff" fillOpacity="0.9">
        {[
          [148, 224], [166, 206], [338, 210], [356, 226],
          [116, 276], [384, 276], [250, 178], [234, 274], [268, 274],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={4.2} />
        ))}
      </g>

      {/* Front Wrapped Cone & Satin Ribbon Bow */}
      <path d="M 122 332 L 250 388 L 378 332 L 284 548 Q 250 560 216 548 Z" fill={`url(#${wrapId})`} stroke="#f0b6c6" strokeWidth="2" />
      <path d="M 250 388 L 236 552" stroke="#e9aebf" strokeWidth="1.8" opacity="0.65" />

      {/* Ribbon Waistband & Bow */}
      <g transform="translate(250 432)">
        <path d="M -52 -6 Q 0 12 52 -6 L 46 14 Q 0 28 -46 14 Z" fill={`url(#${ribbonId})`} />
        {/* Bow tails */}
        <path d="M -6 10 C -26 42, -46 78, -56 108 L -34 94 L -26 112 C -14 78, -4 44, 4 12 Z" fill={`url(#${ribbonId})`} />
        <path d="M 6 10 C 26 42, 46 78, 56 108 L 34 94 L 26 112 C 14 78, 4 44, -4 12 Z" fill={`url(#${ribbonId})`} />
        {/* Bow loops */}
        <path d="M -4 4 C -54 -30, -68 24, -4 12 Z" fill={`url(#${ribbonId})`} />
        <path d="M 4 4 C 54 -30, 68 24, 4 12 Z" fill={`url(#${ribbonId})`} />
        <circle cx="0" cy="7" r="10" fill="#be123c" stroke="#fda4af" strokeOpacity="0.4" strokeWidth="1.5" />
      </g>

      {/* Floating Glossy Hearts & Sparkles */}
      <g className="animate-float">
        <use href="#heart-rose" x="232" y="102" width="36" height="36" />
        <use href="#heart-pink" x="158" y="138" width="28" height="28" />
        <use href="#heart-blush" x="316" y="132" width="30" height="30" />
        <use href="#heart-rose" x="114" y="186" width="20" height="20" />
        <use href="#heart-pink" x="366" y="180" width="22" height="22" />
      </g>
      <Sparkle x={204} y={118} s={12} dur={1.9} delay={-0.4} fill="#f2c14e" />
      <Sparkle x={302} y={108} s={14} dur={2.1} delay={-1.0} fill="#f2c14e" />
      <Sparkle x={388} y={248} s={11} dur={1.8} delay={-0.7} fill="#fda4af" />
      <Sparkle x={108} y={252} s={11} dur={2.3} delay={-1.4} fill="#fda4af" />
    </svg>
  );
}
