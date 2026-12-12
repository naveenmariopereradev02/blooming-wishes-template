/**
 * Scene 3 – Blooming heart-shaped tree
 * ------------------------------------
 * 1. An SVG tree draws itself branch by branch (CSS stroke-dashoffset, pathLength=1)
 *    whose outer boughs and inner limbs sculpt an unmistakable heart silhouette.
 * 2. Glossy pink / orange / yellow hearts pop onto the heart-shaped branches
 *    until the entire canopy glows as one lush heart.
 * Each heart uses <g transform="translate(x y)"><g class="tree-heart"><use .../></g></g>
 * so transform-origin (0,0) works identically across Chrome, Safari, and Firefox.
 */
import { useReducedMotion } from 'framer-motion';
import { useEffect, useId, useMemo } from 'react';
import { seeded } from '../lib/hooks';
import type { HeartTone } from './GlossyHeart';

// ── Geometry ───────────────────────────────────────────────────────────────
const VB_W = 500;
const VB_H = 600;
const CX = 250; // canopy centre x
const CY = 232; // canopy centre y
const SX = 174; // canopy scale x
const SY = 158; // canopy scale y
const RIM_SCALE = 0.93;

/** Parametric heart curve (t in [-PI..PI]: 0 = top cleft, ±PI = bottom vertex) */
function heartPt(t: number, scale = 1) {
  const ux = (16 * Math.pow(Math.sin(t), 3)) / 14.3;
  const uy = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 14.3 + 0.12;
  const ax = 0;
  const ay = -0.15;
  return {
    x: CX + (ax + (ux - ax) * scale) * SX,
    y: CY - (ay + (uy - ay) * scale) * SY,
  };
}

const TRUNK_TOP = heartPt(Math.PI, RIM_SCALE);

function makeHeartPolygon(scale: number, n = 120) {
  return Array.from({ length: n }, (_, i) => heartPt(-Math.PI + (i / n) * Math.PI * 2, scale));
}

function pointInPoly(px: number, py: number, poly: { x: number; y: number }[]) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Smooth cubic Bézier arc along heartPt(t) from t0 to t1 (zero kinks) */
function heartArcPath(t0: number, t1: number, scale: number) {
  const eps = 0.02;
  const p0 = heartPt(t0, scale);
  const p3 = heartPt(t1, scale);
  const p0a = heartPt(t0 - eps, scale);
  const p0b = heartPt(t0 + eps, scale);
  const p1a = heartPt(t1 - eps, scale);
  const p1b = heartPt(t1 + eps, scale);
  const dp0 = { x: (p0b.x - p0a.x) / (2 * eps), y: (p0b.y - p0a.y) / (2 * eps) };
  const dp1 = { x: (p1b.x - p1a.x) / (2 * eps), y: (p1b.y - p1a.y) / (2 * eps) };
  const dt = (t1 - t0) / 3;
  const c1 = { x: p0.x + dp0.x * dt, y: p0.y + dp0.y * dt };
  const c2 = { x: p3.x - dp1.x * dt, y: p3.y - dp1.y * dt };
  return {
    d: `M${p0.x.toFixed(1)} ${p0.y.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`,
    p0,
    p3,
  };
}

function quadPath(p0: { x: number; y: number }, p1: { x: number; y: number }, bendPx = 0) {
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const mx = (p0.x + p1.x) / 2 + nx * bendPx;
  const my = (p0.y + p1.y) / 2 + ny * bendPx;
  return `M${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
}

interface Branch {
  d: string;
  width: number;
  delay: number;
  duration: number;
}
interface Bloom {
  x: number;
  y: number;
  size: number;
  rot: number;
  tone: HeartTone;
  delay: number;
}

function buildHeartTree() {
  const rnd = seeded(53);
  const branches: Branch[] = [];
  const twigBoundary = makeHeartPolygon(RIM_SCALE * 0.96);

  const sprout = (x: number, y: number, angle: number, len: number, depth: number, delayBase: number) => {
    if (depth > 3 || len < 13) return;
    let ex = x + Math.cos(angle) * len;
    let ey = y + Math.sin(angle) * len;
    if (!pointInPoly(ex, ey, twigBoundary)) {
      len *= 0.6;
      ex = x + Math.cos(angle) * len;
      ey = y + Math.sin(angle) * len;
      if (!pointInPoly(ex, ey, twigBoundary) || len < 11) return;
    }
    const widths = [4.6, 3.1, 2.1, 1.4];
    const bend = (rnd() - 0.5) * len * 0.24;
    branches.push({
      d: quadPath({ x, y }, { x: ex, y: ey }, bend),
      width: widths[depth] ?? 1.4,
      delay: delayBase,
      duration: 0.4,
    });
    const kids = depth <= 1 ? 2 : rnd() < 0.65 ? 2 : 1;
    for (let k = 0; k < kids; k++) {
      const spread = kids === 1 ? (rnd() - 0.5) * 0.34 : (k === 0 ? -1 : 1) * (0.35 + rnd() * 0.14);
      sprout(ex, ey, angle + spread, len * (0.68 + rnd() * 0.12), depth + 1, delayBase + 0.2);
    }
  };

  // 1. Left & right outer heart-contour boughs arching around both lobes into the top cleft
  const stops = [3.11, 2.58, 2.06, 1.54, 1.04, 0.56, 0.07];
  const rimWidths = [10.5, 8.6, 6.9, 5.3, 3.7, 2.3];

  for (const side of [-1, 1] as const) {
    for (let i = 0; i < stops.length - 1; i++) {
      const arc = heartArcPath(side * stops[i], side * stops[i + 1], RIM_SCALE);
      const delay = 0.82 + i * 0.2 + (side === 1 ? 0.04 : 0);
      branches.push({
        d: arc.d,
        width: rimWidths[i],
        delay,
        duration: 0.34,
      });

      if (i <= 4) {
        const tangent = Math.atan2(arc.p3.y - arc.p0.y, arc.p3.x - arc.p0.x);
        const inward = tangent - side * (0.65 + rnd() * 0.14);
        sprout(arc.p3.x, arc.p3.y, inward, 64 - i * 8, 0, delay + 0.16);
      }
    }
  }

  // 2. Inner tree limbs filling both heart lobes while keeping the top cleft crisp
  for (const side of [-1, 1] as const) {
    const f0 = { x: TRUNK_TOP.x, y: TRUNK_TOP.y - 4 };
    const f1 = { x: CX + side * 34, y: 320 };
    const f2 = { x: CX + side * 78, y: 230 };
    const f3 = { x: CX + side * 102, y: 138 };
    branches.push({ d: quadPath(f0, f1, side * -5), width: 7.6, delay: 0.92, duration: 0.36 });
    branches.push({ d: quadPath(f1, f2, side * -8), width: 5.5, delay: 1.18, duration: 0.36 });
    branches.push({ d: quadPath(f2, f3, side * -6), width: 3.6, delay: 1.44, duration: 0.36 });

    sprout(f1.x, f1.y, -Math.PI / 2 - side * 0.18, 66, 0, 1.24);
    sprout(f1.x, f1.y, -Math.PI / 2 + side * 0.68, 58, 1, 1.28);
    sprout(f2.x, f2.y, -Math.PI / 2 - side * 0.42, 54, 1, 1.48);
    sprout(f2.x, f2.y, -Math.PI / 2 + side * 0.56, 52, 1, 1.5);
    sprout(f3.x, f3.y, -Math.PI / 2 + side * 0.38, 38, 2, 1.68);
    sprout(f3.x, f3.y, -Math.PI / 2 - side * 0.45, 36, 2, 1.7);
  }

  return branches;
}

function buildBlooms(startAt: number) {
  const rnd = seeded(2026);
  const bloomBoundary = makeHeartPolygon(0.99);
  const pts: Omit<Bloom, 'delay'>[] = [];

  for (let py = 36; py <= 410; py += 19) {
    for (let px = 50; px <= 450; px += 21) {
      const jx = px + (rnd() - 0.5) * 13;
      const jy = py + (rnd() - 0.5) * 13;
      if (!pointInPoly(jx, jy, bloomBoundary)) continue;
      const r = rnd();
      const tone: HeartTone =
        r < 0.42 ? 'pink' : r < 0.65 ? 'orange' : r < 0.84 ? 'yellow' : r < 0.94 ? 'blush' : 'rose';
      pts.push({
        x: jx,
        y: jy,
        size: 23 + rnd() * 13,
        rot: (rnd() - 0.5) * 34,
        tone,
      });
    }
  }

  // Contour ring right along the heart rim for a razor-sharp heart silhouette
  const outlineCount = 52;
  for (let i = 0; i < outlineCount; i++) {
    const pt = heartPt((i / outlineCount) * Math.PI * 2, 0.94);
    const r = rnd();
    const tone: HeartTone = r < 0.44 ? 'pink' : r < 0.68 ? 'orange' : r < 0.86 ? 'yellow' : 'blush';
    pts.push({
      x: pt.x + (rnd() - 0.5) * 5,
      y: pt.y + (rnd() - 0.5) * 5,
      size: 22 + rnd() * 9,
      rot: (rnd() - 0.5) * 28,
      tone,
    });
  }

  return pts
    .map((p) => ({ p, k: Math.hypot((p.x - CX) / SX, (p.y - (CY + 45)) / SY) + rnd() * 0.85 }))
    .sort((a, b) => a.k - b.k)
    .map(({ p }, i) => ({ ...p, delay: startAt + i * 0.013 }));
}

// Pre-computed once at module load
const BRANCHES = buildHeartTree();
const BLOOM_START = 2.45;
const BLOOMS = buildBlooms(BLOOM_START);
export const BLOOM_TOTAL_MS = (BLOOMS[BLOOMS.length - 1].delay + 0.6) * 1000;

interface Props {
  onBloomed: () => void;
  className?: string;
  tones?: HeartTone[];
  instant?: boolean;
}

export default function BloomTree({ onBloomed, className, tones, instant = false }: Props) {
  const reduced = useReducedMotion();
  const uid = useId();
  const skipAnim = !!reduced || instant;
  const barkId = `${uid}-bark`;
  const groundId = `${uid}-ground`;
  const maskId = `${uid}-trunk-reveal`;

  useEffect(() => {
    if (instant) {
      onBloomed();
      return;
    }
    const id = window.setTimeout(onBloomed, reduced ? 900 : BLOOM_TOTAL_MS);
    return () => window.clearTimeout(id);
  }, [onBloomed, reduced, instant]);

  // Sort hearts back-to-front by y so lower hearts overlap upper ones naturally
  const blooms = useMemo(() => [...BLOOMS].sort((a, b) => a.y - b.y), []);

  return (
    <svg
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      className={className}
      style={{ transform: 'translateZ(0)', contain: 'layout paint style' }}
      role="img"
      aria-label="A heart-shaped tree that grows and blooms with glossy hearts"
    >
      <defs>
        <linearGradient id={barkId} gradientUnits="userSpaceOnUse" x1="200" y1="600" x2="300" y2="80">
          <stop offset="0" stopColor="#7a2c37" />
          <stop offset="0.55" stopColor="#9a4552" />
          <stop offset="1" stopColor="#b35a66" />
        </linearGradient>
        <radialGradient id={groundId} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#e9b7ad" stopOpacity="0.6" />
          <stop offset="1" stopColor="#e9b7ad" stopOpacity="0" />
        </radialGradient>
        {/* Smoothly reveals the tapered trunk upward */}
        <mask id={maskId}>
          <path
            d={`M250 ${VB_H + 8} C 246 530, 254 465, ${TRUNK_TOP.x} ${TRUNK_TOP.y - 8}`}
            fill="none"
            stroke="#fff"
            strokeWidth="44"
            strokeLinecap="round"
            pathLength={1}
            className={skipAnim ? undefined : 'draw-stroke'}
            style={skipAnim ? undefined : ({ '--delay': '0.2s', '--dur': '0.75s' } as React.CSSProperties)}
          />
        </mask>
      </defs>

      <ellipse cx="250" cy="594" rx="110" ry="10" fill={`url(#${groundId})`} />

      {/* Smoothly tapered trunk */}
      <path
        d={`M238 ${VB_H} C 242 530, 244 465, ${(TRUNK_TOP.x - 6).toFixed(1)} ${TRUNK_TOP.y.toFixed(1)} L ${(TRUNK_TOP.x + 6).toFixed(1)} ${TRUNK_TOP.y.toFixed(1)} C 256 465, 258 530, 262 ${VB_H} Z`}
        fill={`url(#${barkId})`}
        mask={`url(#${maskId})`}
      />

      {/* Heart-shaped branches */}
      <g fill="none" stroke={`url(#${barkId})`} strokeLinecap="round" strokeLinejoin="round">
        {BRANCHES.map((b, i) => (
          <path
            key={i}
            d={b.d}
            strokeWidth={b.width}
            pathLength={1}
            className={skipAnim ? undefined : 'draw-stroke'}
            style={
              skipAnim
                ? undefined
                : ({ '--delay': `${b.delay.toFixed(2)}s`, '--dur': `${b.duration}s` } as React.CSSProperties)
            }
          />
        ))}
      </g>

      {/* Glossy hearts – anchored via <g transform="translate(x y)"> so scale/rotate centres cleanly in Chrome */}
      <g>
        {blooms.map((h, i) => (
          <g key={i} transform={`translate(${h.x.toFixed(1)} ${h.y.toFixed(1)})`}>
            <g
              className={instant ? undefined : 'tree-heart'}
              style={
                instant
                  ? { transform: `rotate(${h.rot.toFixed(1)}deg)` }
                  : ({
                      '--r': `${h.rot.toFixed(1)}deg`,
                      animationDelay: reduced ? '0s' : `${h.delay.toFixed(3)}s`,
                    } as React.CSSProperties)
              }
            >
              <use
                href={`#heart-${tones?.length ? tones[i % tones.length] : h.tone}`}
                x={-h.size / 2}
                y={-h.size / 2}
                width={h.size}
                height={h.size}
              />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}
