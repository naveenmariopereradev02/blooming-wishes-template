/**
 * Occasion-matched 3D glossy target icons for the Scene 1 Bow & Arrow screen.
 * Automatically switches target icon when the user picks an occasion preset:
 *  - birthday:    Glossy Strawberry Birthday Cupcake with lit candle
 *  - anniversary: Gleaming Gold Diamond Ring
 *  - graduation:  Emerald & Gold Graduation Cap
 *  - christmas:   Glossy Festive Christmas Bauble Ornament with star & holly
 *  - mothers-day / valentines: Glossy 3D Rose Heart
 */
import { useId } from 'react';
import type { OccasionId } from '../types/wish';
import { GlossyHeart, HEART_PATH, type HeartTone } from './GlossyHeart';

const STAR_PATH = 'M16 2 L19.8 11.4 L30 12.2 L22.2 18.8 L24.6 28.8 L16 23.4 L7.4 28.8 L9.8 18.8 L2 12.2 L12.2 11.4 Z';
const DIAMOND_PATH = 'M16 2 L28 16 L16 30 L4 16 Z';
const PETAL_PATH = 'M16 2 C24 8 26 20 16 30 C6 20 8 8 16 2 Z';
const SNOWFLAKE_PATH =
  'M16 2 L18 11 L27 7 L21 15 L30 18 L20 20 L25 28 L16 22 L7 28 L12 20 L2 18 L11 15 L5 7 L14 11 Z';

export interface BurstTheme {
  confettiPath: string;
  ringPrimary: string;
  ringSecondary: string;
  washGradient: string;
}

export function getBurstTheme(occasion: OccasionId = 'birthday'): BurstTheme {
  switch (occasion) {
    case 'anniversary':
      return {
        confettiPath: DIAMOND_PATH,
        ringPrimary: 'rgba(192, 132, 252, 0.78)',
        ringSecondary: '#f2c14e',
        washGradient: 'radial-gradient(circle, #c084fc 0%, #9333ea 55%, #6b21a8 100%)',
      };
    case 'mothers-day':
      return {
        confettiPath: PETAL_PATH,
        ringPrimary: 'rgba(251, 146, 60, 0.75)',
        ringSecondary: '#f472b6',
        washGradient: 'radial-gradient(circle, #fb923c 0%, #d95d39 55%, #a3371a 100%)',
      };
    case 'graduation':
      return {
        confettiPath: STAR_PATH,
        ringPrimary: 'rgba(52, 211, 153, 0.78)',
        ringSecondary: '#eab308',
        washGradient: 'radial-gradient(circle, #34d399 0%, #1f7a5c 55%, #0e4231 100%)',
      };
    case 'christmas':
      return {
        confettiPath: SNOWFLAKE_PATH,
        ringPrimary: 'rgba(74, 222, 128, 0.8)',
        ringSecondary: '#fde047',
        washGradient: 'radial-gradient(circle, #4ade80 0%, #1f7a5c 55%, #14532d 100%)',
      };
    case 'valentines':
      return {
        confettiPath: HEART_PATH,
        ringPrimary: 'rgba(244, 63, 94, 0.78)',
        ringSecondary: '#fda4af',
        washGradient: 'radial-gradient(circle, #fb7185 0%, #e11d48 55%, #9f1239 100%)',
      };
    case 'birthday':
    default:
      return {
        confettiPath: STAR_PATH,
        ringPrimary: 'rgba(244, 114, 182, 0.78)',
        ringSecondary: '#facc15',
        washGradient: 'radial-gradient(circle, #f26878 0%, #df4254 55%, #c82e44 100%)',
      };
  }
}

/** Occasion-matched explosion particle shard when the arrow hits the Scene 1 target. */
export function BurstShard({
  occasion = 'birthday',
  index,
  size,
  tone,
}: {
  occasion?: OccasionId;
  index: number;
  size: number;
  tone: HeartTone;
}) {
  const variant = index % 3;

  // 1. Valentine's: glossy Cupid hearts + velvet rose petals
  if (occasion === 'valentines') {
    if (variant === 2) {
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
          <path d="M16 3 C25 9 27 21 16 30 C5 21 7 9 16 3 Z" fill={index % 2 === 0 ? '#f43f5e' : '#fb7185'} />
          <path d="M16 6 C20 10 21 17 16 24" fill="none" stroke="#ffe4e6" strokeOpacity="0.45" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    }
    return <GlossyHeart tone={tone} size={size} />;
  }

  // 2. Mother's Day: blooming pastel flowers + warm hearts
  if (occasion === 'mothers-day') {
    if (variant === 0) return <GlossyHeart tone={tone} size={size} />;
    const petalColor = variant === 1 ? '#fb7185' : '#fdba74';
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="16" cy="9" rx="4.6" ry="6.6" fill={petalColor} transform={`rotate(${a} 16 16)`} />
        ))}
        <circle cx="16" cy="16" r="4" fill="#fde047" />
      </svg>
    );
  }

  // 3. Anniversary: sparkling faceted diamonds + gleaming gold rings + star glints
  if (occasion === 'anniversary') {
    if (variant === 0) {
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
          <polygon points="16,3 28,13 16,29 4,13" fill="#e0f2fe" stroke="#c084fc" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="10,3 22,3 28,13 4,13" fill="#ffffff" fillOpacity="0.8" />
        </svg>
      );
    }
    if (variant === 1) {
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
          <circle cx="16" cy="16" r="10" fill="none" stroke="#f5c95c" strokeWidth="4.2" />
          <circle cx="16" cy="16" r="10" fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.2" />
        </svg>
      );
    }
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <path d="M16 2 Q17 15 30 16 Q17 17 16 30 Q15 17 2 16 Q15 15 16 2 Z" fill={index % 2 === 0 ? '#fde047' : '#e879f9'} />
      </svg>
    );
  }

  // 4. Graduation: mini tossed grad caps + golden achievement stars + laurel leaves
  if (occasion === 'graduation') {
    if (variant === 0) {
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
          <path d="M16 6 L30 13 L16 20 L2 13 Z" fill="#184739" stroke="#eab308" strokeWidth="1.2" />
          <path d="M8 16 L9 23 C13 26, 19 26, 23 23 L24 16 Z" fill="#12382d" />
          <line x1="26" y1="15" x2="26" y2="25" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    }
    if (variant === 1) {
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
          <path d={STAR_PATH} fill="#fde047" stroke="#ca8a04" strokeWidth="1" />
        </svg>
      );
    }
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <ellipse cx="16" cy="16" rx="11" ry="5" fill="#34d399" transform="rotate(-30 16 16)" />
        <line x1="8" y1="20" x2="24" y2="12" stroke="#d1fae5" strokeWidth="1.4" />
      </svg>
    );
  }

  // 5. Christmas: crisp snowflakes + glowing gold stars + festive baubles
  if (occasion === 'christmas') {
    if (variant === 0) {
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
          <g stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round">
            <line x1="16" y1="3" x2="16" y2="29" />
            <line x1="4.7" y1="9.5" x2="27.3" y2="22.5" />
            <line x1="27.3" y1="9.5" x2="4.7" y2="22.5" />
          </g>
          <circle cx="16" cy="16" r="3" fill="#bae6fd" />
        </svg>
      );
    }
    if (variant === 1) {
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
          <path d={STAR_PATH} fill="#fde047" />
        </svg>
      );
    }
    const baubleColor = index % 2 === 0 ? '#ef4444' : '#4ade80';
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <rect x="13" y="4" width="6" height="4" rx="1" fill="#eab308" />
        <circle cx="16" cy="18" r="10" fill={baubleColor} />
        <ellipse cx="12.5" cy="14.5" rx="2.8" ry="4" fill="#ffffff" fillOpacity="0.55" transform="rotate(-25 12.5 14.5)" />
      </svg>
    );
  }

  // 6. Birthday: glossy mini strawberries + golden stars + colorful sprinkles
  if (variant === 0) {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <path d="M16 7 C24 7 25 16 21 23 C19 27 17 28 16 28 C15 28 13 27 11 23 C7 16 8 7 16 7 Z" fill="#e11d48" />
        <ellipse cx="13" cy="14" rx="2" ry="3.5" fill="#ffffff" fillOpacity="0.45" />
        <circle cx="16" cy="18" r="1" fill="#fde68a" />
        <circle cx="19" cy="15" r="1" fill="#fde68a" />
        <path d="M16 8 C13 4 9 5 10 9 C13 9 19 9 22 9 C23 5 19 4 16 8 Z" fill="#22c55e" />
      </svg>
    );
  }
  if (variant === 1) {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <path d={STAR_PATH} fill={index % 2 === 0 ? '#fde047' : '#fb7185'} />
      </svg>
    );
  }
  const sprinklePalette = ['#38bdf8', '#f472b6', '#4ade80', '#fb923c', '#facc15'];
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect x="6" y="12" width="20" height="8" rx="4" fill={sprinklePalette[index % sprinklePalette.length]} />
      <rect x="9" y="13.5" width="12" height="2" rx="1" fill="#ffffff" fillOpacity="0.45" />
    </svg>
  );
}

interface Props {
  occasion?: OccasionId;
  size: number;
  className?: string;
}

export default function TargetIcon({ occasion = 'birthday', size, className = '' }: Props) {
  const uid = useId();

  if (occasion === 'mothers-day' || occasion === 'valentines') {
    return <GlossyHeart tone="rose" size={size} className={className} />;
  }

  if (occasion === 'birthday') {
    const frostId = `${uid}-frost`;
    const cupId = `${uid}-cup`;
    const berryId = `${uid}-berry`;
    const flameId = `${uid}-flame`;
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        className={className}
        aria-hidden
      >
        <defs>
          <linearGradient id={cupId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#f472b6" />
            <stop offset="45%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#be123c" />
          </linearGradient>
          <radialGradient id={frostId} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="60%" stopColor="#ffe4ec" />
            <stop offset="100%" stopColor="#f9b8cb" />
          </radialGradient>
          <radialGradient id={berryId} cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#ff6b7d" />
            <stop offset="55%" stopColor="#e11d48" />
            <stop offset="100%" stopColor="#9f1239" />
          </radialGradient>
          <linearGradient id={flameId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="45%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
        </defs>

        {/* Cupcake wrapper */}
        <path d="M 28 66 L 92 66 L 82 104 C 80 110, 40 110, 38 104 Z" fill={`url(#${cupId})`} />
        <g stroke="#ffffff" strokeOpacity="0.28" strokeWidth="2.4" strokeLinecap="round">
          <line x1="44" y1="70" x2="48" y2="104" />
          <line x1="60" y1="70" x2="60" y2="106" />
          <line x1="76" y1="70" x2="72" y2="104" />
        </g>

        {/* Fluffy whipped cream frosting */}
        <path
          d="M 22 66 C 18 52, 32 44, 42 44 C 42 32, 78 32, 78 44 C 88 44, 102 52, 98 66 C 95 73, 25 73, 22 66 Z"
          fill={`url(#${frostId})`}
        />
        <ellipse cx="44" cy="48" rx="12" ry="6" fill="#ffffff" fillOpacity="0.7" transform="rotate(-14 44 48)" />

        {/* Colorful sprinkles */}
        <rect x="34" y="57" width="7" height="3" rx="1.5" fill="#facc15" transform="rotate(24 34 57)" />
        <rect x="52" y="54" width="7" height="3" rx="1.5" fill="#38bdf8" transform="rotate(-22 52 54)" />
        <rect x="78" y="56" width="7" height="3" rx="1.5" fill="#4ade80" transform="rotate(30 78 56)" />
        <rect x="65" y="61" width="7" height="3" rx="1.5" fill="#f43f5e" transform="rotate(-15 65 61)" />

        {/* Glossy red strawberry accent */}
        <g transform="translate(76 42) rotate(16)">
          <path d="M 0 -10 C 9 -10, 11 -1, 7 8 C 4 12, 1 13, 0 13 C -1 13, -4 12, -7 8 C -11 -1, -9 -10, 0 -10 Z" fill={`url(#${berryId})`} />
          <ellipse cx="-3" cy="-2" rx="2" ry="4" fill="#ffffff" fillOpacity="0.45" />
          <path d="M 0 -9 C -3 -13, -8 -12, -7 -8 C -4 -8, 4 -8, 7 -8 C 8 -12, 3 -13, 0 -9 Z" fill="#22c55e" />
        </g>

        {/* Birthday candle + glowing flame */}
        <rect x="55" y="21" width="10" height="24" rx="4" fill="#fde047" />
        <line x1="56" y1="29" x2="64" y2="25" stroke="#f43f5e" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="56" y1="37" x2="64" y2="33" stroke="#f43f5e" strokeWidth="2.4" strokeLinecap="round" />
        <g className="candle-flame">
          <circle cx="60" cy="12" r="12" fill="#fde047" fillOpacity="0.35" />
          <path d="M 60 3 C 66 9, 66 17, 60 20 C 54 17, 54 9, 60 3 Z" fill={`url(#${flameId})`} />
          <path d="M 60 9 C 62.5 13, 62.5 17, 60 19 C 57.5 17, 57.5 13, 60 9 Z" fill="#ffffff" fillOpacity="0.88" />
        </g>
      </svg>
    );
  }

  if (occasion === 'anniversary') {
    const ringId = `${uid}-ring`;
    const diaId = `${uid}-dia`;
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className} aria-hidden>
        <defs>
          <linearGradient id={ringId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff8cc" />
            <stop offset="40%" stopColor="#f5c95c" />
            <stop offset="78%" stopColor="#d4921e" />
            <stop offset="100%" stopColor="#ffe89c" />
          </linearGradient>
          <linearGradient id={diaId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="48%" stopColor="#dbeafe" />
            <stop offset="85%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>
        </defs>
        {/* Gleaming gold band */}
        <circle cx="60" cy="72" r="34" fill="none" stroke={`url(#${ringId})`} strokeWidth="11" />
        <circle cx="60" cy="72" r="34" fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="2.2" />
        {/* Diamond setting */}
        <path d="M 48 41 L 44 30 L 76 30 L 72 41 Z" fill={`url(#${ringId})`} />
        <polygon points="60,8 82,27 60,44 38,27" fill={`url(#${diaId})`} stroke="#93c5fd" strokeWidth="1.4" strokeLinejoin="round" />
        <polygon points="48,8 72,8 82,27 38,27" fill="#ffffff" fillOpacity="0.72" />
        <line x1="48" y1="8" x2="53" y2="27" stroke="#9333ea" strokeOpacity="0.3" strokeWidth="1.2" />
        <line x1="72" y1="8" x2="67" y2="27" stroke="#9333ea" strokeOpacity="0.3" strokeWidth="1.2" />
        {/* Starlight sparkle */}
        <path className="sparkle-twinkle" d="M 88 10 Q 89 17 96 18 Q 89 19 88 26 Q 87 19 80 18 Q 87 17 88 10 Z" fill="#fde047" />
        <path className="sparkle-twinkle" style={{ '--delay': '-0.9s' } as React.CSSProperties} d="M 28 24 Q 29 29 34 30 Q 29 31 28 36 Q 27 31 22 30 Q 27 29 28 24 Z" fill="#ffffff" />
      </svg>
    );
  }

  if (occasion === 'graduation') {
    const capId = `${uid}-cap`;
    const goldId = `${uid}-gold`;
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className={className} aria-hidden>
        <defs>
          <linearGradient id={capId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2f705c" />
            <stop offset="55%" stopColor="#184739" />
            <stop offset="100%" stopColor="#0d2c23" />
          </linearGradient>
          <linearGradient id={goldId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#b47b16" />
          </linearGradient>
        </defs>
        <g transform="rotate(-7 60 60)">
          {/* Cap base */}
          <path d="M 30 60 L 34 86 C 46 98, 74 98, 86 86 L 90 60 Z" fill="#12382d" />
          <path d="M 34 80 C 46 91, 74 91, 86 80" fill="none" stroke={`url(#${goldId})`} strokeWidth="2.8" />
          {/* Mortarboard diamond */}
          <path d="M 60 22 L 112 49 L 60 76 L 8 49 Z" fill={`url(#${capId})`} stroke="#45947a" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="60" cy="49" r="4.5" fill={`url(#${goldId})`} />
          {/* Cord + swinging gold tassel */}
          <path d="M 60 49 Q 84 52 98 62" fill="none" stroke={`url(#${goldId})`} strokeWidth="3" strokeLinecap="round" />
          <g transform="translate(98 62)">
            <g className="animate-sway">
              <line x1="0" y1="0" x2="0" y2="22" stroke={`url(#${goldId})`} strokeWidth="3" strokeLinecap="round" />
              <path d="M -5 21 L 5 21 L 7 38 C 2 40, -2 40, -7 38 Z" fill={`url(#${goldId})`} />
            </g>
          </g>
        </g>
        <path className="sparkle-twinkle" d="M 24 22 Q 25 28 31 29 Q 25 30 24 36 Q 23 30 17 29 Q 23 28 24 22 Z" fill="#fde047" />
      </svg>
    );
  }

  // Christmas: Glossy Festive Bauble Ornament with golden star & holly leaves
  const ballId = `${uid}-ball`;
  const capId = `${uid}-xcap`;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={className} aria-hidden>
      <defs>
        <radialGradient id={ballId} cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#86efac" />
          <stop offset="45%" stopColor="#22c55e" />
          <stop offset="85%" stopColor="#15803d" />
          <stop offset="100%" stopColor="#14532d" />
        </radialGradient>
        <linearGradient id={capId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#eab308" />
          <stop offset="50%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>
      </defs>
      {/* Hanging loop & gold cap */}
      <circle cx="60" cy="14" r="7" fill="none" stroke="#eab308" strokeWidth="3.2" />
      <rect x="49" y="19" width="22" height="12" rx="4" fill={`url(#${capId})`} />
      {/* Glossy light-green Christmas bauble */}
      <circle cx="60" cy="68" r="41" fill={`url(#${ballId})`} />
      {/* Festive red ribbon band & gold trim */}
      <path d="M 21 63 Q 60 76 99 63 L 98 75 Q 60 88 22 75 Z" fill="#e11d48" />
      <path d="M 21 63 Q 60 76 99 63" fill="none" stroke="#fde047" strokeWidth="2.2" />
      <path d="M 22 75 Q 60 88 98 75" fill="none" stroke="#fde047" strokeWidth="2.2" />
      {/* Center twinkling golden star */}
      <path
        className="xmas-star"
        style={{ transformOrigin: '60px 71px' }}
        d="M 60 57 L 63.4 66.2 L 73 66.6 L 65.4 72.4 L 68 81.6 L 60 76.2 L 52 81.6 L 54.6 72.4 L 47 66.6 L 56.6 66.2 Z"
        fill="#fde047"
      />
      {/* Gloss specular highlight */}
      <ellipse cx="42" cy="48" rx="9" ry="15" fill="#ffffff" fillOpacity="0.38" transform="rotate(-28 42 48)" />
      {/* Holly berries & leaves at top */}
      <ellipse cx="47" cy="32" rx="9" ry="4.5" fill="#15803d" transform="rotate(-24 47 32)" />
      <ellipse cx="73" cy="32" rx="9" ry="4.5" fill="#15803d" transform="rotate(24 73 32)" />
      <circle cx="56" cy="32" r="4" fill="#ef4444" />
      <circle cx="64" cy="32" r="4" fill="#ef4444" />
      <circle cx="60" cy="36" r="4" fill="#dc2626" />
    </svg>
  );
}
