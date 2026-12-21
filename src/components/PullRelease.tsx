/**
 * Scene 1 – Cupid Bow & Arrow → Heart Blow-Up
 * -------------------------------------------
 * • A glowing glossy 3D heart pulses near the upper-centre.
 * • A golden-rosewood Cupid bow & heart-tipped arrow sits at lower-left,
 *   aimed toward the heart (matching sample 01).
 * • Pull back & aim (mouse or touch via Pointer Events):
 *     - bow rotates to aim, limbs flex, string draws into a V, sight dots extend
 *     - short pull snaps back with a string twang
 *     - full pull fires the arrow across the screen
 * • When the arrow hits the heart (or via tap / Enter fallback), the heart
 *   swells under pressure and BLOWS UP into mini glossy hearts, shockwave
 *   rings, and heart confetti before blooming into Scene 2!
 */
import confetti from 'canvas-confetti';
import { motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { seeded } from '../lib/hooks';
import { getUi } from '../lib/i18n';
import { useMusic } from '../lib/music';
import { getPreset } from '../lib/presets';
import { useWish } from '../lib/wish';
import { HEART_PATH, type HeartTone } from './GlossyHeart';
import TargetIcon, { BurstShard, getBurstTheme } from './TargetIcon';

interface Props {
  onLaunch: () => void;
  contained?: boolean;
  hasTopControls?: boolean;
}

const MAX_PULL = 96;
const FIRE_THRESHOLD = 34;
const TAP_DISTANCE = 12;
const TAP_TIME = 600;
const ARROW_LEN = 88;

/** Shortest distance from point P to segment AB (prevents high-speed arrow tunneling). */
function distToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax;
  const dy = by - ay;
  const l2 = dx * dx + dy * dy;
  if (l2 === 0) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function normalizeAngleDiff(a: number, b: number) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export default function PullRelease({ onLaunch, contained = false, hasTopControls = false }: Props) {
  const { wish } = useWish();
  const t = getUi(wish.lang);
  const preset = getPreset(wish.occasion);
  const burstTheme = getBurstTheme(wish.occasion);
  const music = useMusic();
  const reduced = !!useReducedMotion();
  const uid = useId();
  const bowWoodId = `${uid}-bow-wood`;
  const sectionRef = useRef<HTMLElement>(null);

  const [vp, setVp] = useState(() => ({
    w: contained ? 340 : typeof window !== 'undefined' ? window.innerWidth : 1200,
    h: contained ? 600 : typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  useEffect(() => {
    if (contained) {
      const el = sectionRef.current;
      if (!el) return;
      const sync = () => {
        if (el.clientWidth > 0 && el.clientHeight > 0) {
          setVp({ w: el.clientWidth, h: el.clientHeight });
        }
      };
      sync();
      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : null;
      ro?.observe(el);
      return () => ro?.disconnect();
    }
    const update = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [contained]);

  // Responsive layout coordinates for the target heart and Cupid bow
  const portrait = vp.h > vp.w && vp.w < 640;
  const heartSize = Math.round(Math.max(contained ? 76 : 104, Math.min(172, Math.min(vp.w, vp.h) * 0.27)));
  const heartPos = useMemo(
    () => ({
      x: Math.round(vp.w * (contained ? 0.56 : portrait ? 0.54 : 0.55)),
      y: Math.round(vp.h * (contained ? 0.37 : portrait ? 0.36 : 0.39)),
    }),
    [vp.w, vp.h, portrait, contained],
  );
  const bowPos = useMemo(
    () => ({
      x: Math.round(vp.w * (contained ? 0.3 : portrait ? 0.28 : 0.31)),
      y: Math.round(vp.h * (contained ? 0.67 : 0.69)),
    }),
    [vp.w, vp.h, portrait, contained],
  );
  const restAngle = useMemo(
    () => Math.atan2(heartPos.y - bowPos.y, heartPos.x - bowPos.x),
    [heartPos, bowPos],
  );

  // Interactive bow state
  const [pull, setPull] = useState(0);
  const [angle, setAngle] = useState(restAngle);
  const [dragging, setDragging] = useState(false);
  const [lockedOn, setLockedOn] = useState(true);
  const [arrowLoaded, setArrowLoaded] = useState(true);
  const [flyingArrow, setFlyingArrow] = useState<{ x: number; y: number; angle: number } | null>(null);
  const [heartPhase, setHeartPhase] = useState<'idle' | 'swelling' | 'exploded'>('idle');

  // Keep resting angle synced when viewport resizes before user shoots
  useEffect(() => {
    if (!dragging && arrowLoaded && heartPhase === 'idle') {
      setAngle(restAngle);
      liveAim.current.angle = restAngle;
    }
  }, [restAngle, dragging, arrowLoaded, heartPhase]);

  const dragStart = useRef<{ x: number; y: number; t: number } | null>(null);
  const liveAim = useRef<{ angle: number; pull: number }>({ angle: restAngle, pull: 0 });
  const rafRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  // Subtle idle draw-back hint so the bow mechanic is immediately obvious
  useEffect(() => {
    if (dragging || !arrowLoaded || heartPhase !== 'idle' || reduced) return;
    let active = true;
    let animId = 0;
    const startId = window.setTimeout(() => {
      const t0 = performance.now();
      const tick = (now: number) => {
        if (!active) return;
        const cycle = ((now - t0) / 2400) % 1;
        // Gentle pull out & release during the first half of each 2.4s loop
        const wave = cycle < 0.55 ? Math.sin((cycle / 0.55) * Math.PI) : 0;
        setPull(wave * 24);
        setAngle(restAngle);
        setLockedOn(true);
        animId = requestAnimationFrame(tick);
      };
      animId = requestAnimationFrame(tick);
    }, 1400);
    return () => {
      active = false;
      clearTimeout(startId);
      cancelAnimationFrame(animId);
    };
  }, [dragging, arrowLoaded, heartPhase, reduced, restAngle]);

  // Pre-computed explosion shards for the target blow-up
  const shards = useMemo(() => {
    const rnd = seeded(532026);
    const tones: HeartTone[] = preset.heartTones.length ? preset.heartTones : ['rose', 'pink', 'orange', 'yellow', 'blush'];
    return Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2 + (rnd() - 0.5) * 0.25;
      const dist = 110 + rnd() * 190;
      return {
        id: i,
        dx: Math.cos(a) * dist,
        dy: Math.sin(a) * dist - 18,
        size: 18 + rnd() * 24,
        rot: (rnd() - 0.5) * 260,
        tone: tones[i % tones.length],
        delay: rnd() * 0.06,
      };
    });
  }, [preset.heartTones]);

  /** Triggers the dramatic target swell → blow-up → wave → Scene 2 */
  const blowUpHeart = useCallback(() => {
    setFlyingArrow(null);
    setHeartPhase((prev) => {
      if (prev !== 'idle') return prev;

      // Start background music the exact instant the arrow hits the target!
      music.start();

      if (reduced) {
        confetti({
          origin: { x: heartPos.x / vp.w, y: heartPos.y / vp.h },
          particleCount: 24,
          spread: 80,
          colors: preset.confettiPalette,
          zIndex: 80,
        });
        later(() => setHeartPhase('exploded'), 80);
        later(onLaunch, 520);
        return 'swelling';
      }

      // Phase 1 (0–150ms): target swells rapidly under the arrow's impact
      later(() => {
        setHeartPhase('exploded');
        const burstShape = confetti.shapeFromPath({ path: burstTheme.confettiPath || HEART_PATH });
        confetti({
          origin: { x: heartPos.x / vp.w, y: heartPos.y / vp.h },
          particleCount: 75,
          spread: 360,
          startVelocity: 36,
          gravity: 0.65,
          scalar: 1.55,
          ticks: 220,
          shapes: [burstShape, 'circle'],
          colors: preset.confettiPalette,
          zIndex: 80,
        });
      }, 150);

      // Phase 2: transition into Scene 2 once the explosion wave fills the screen
      later(onLaunch, 980);
      return 'swelling';
    });
    },
    [heartPos, vp.w, vp.h, reduced, later, onLaunch, music, preset.confettiPalette, burstTheme.confettiPath],
  );

  /** Launches the arrow from the bow along `shotAngle` with `shotPull` power */
  const fireArrow = useCallback(
    (shotAngle: number, shotPull: number) => {
      if (!arrowLoaded || heartPhase !== 'idle') return;
      setArrowLoaded(false);

      // Elastic bowstring twang back to rest
      const p0 = shotPull;
      const tTwang = performance.now();
      const twang = (now: number) => {
        const dt = (now - tTwang) / 280;
        if (dt >= 1) {
          setPull(0);
          return;
        }
        setPull(p0 * Math.exp(-dt * 6) * Math.cos(dt * Math.PI * 3.5));
        requestAnimationFrame(twang);
      };
      requestAnimationFrame(twang);

      // Spawn flying arrow from the nock position
      const nockOffset = -10 - shotPull * 0.72;
      let ax = bowPos.x + Math.cos(shotAngle) * nockOffset;
      let ay = bowPos.y + Math.sin(shotAngle) * nockOffset;
      const speed = 1150 + (shotPull / MAX_PULL) * 850; // px / second
      const vx = Math.cos(shotAngle) * speed;
      const vy = Math.sin(shotAngle) * speed;
      const hitRadius = heartSize * 0.56;

      setFlyingArrow({ x: ax, y: ay, angle: shotAngle });

      let last = performance.now();
      const step = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;

        const prevTipX = ax + Math.cos(shotAngle) * ARROW_LEN;
        const prevTipY = ay + Math.sin(shotAngle) * ARROW_LEN;

        ax += vx * dt;
        ay += vy * dt;

        const nextTipX = ax + Math.cos(shotAngle) * ARROW_LEN;
        const nextTipY = ay + Math.sin(shotAngle) * ARROW_LEN;

        // Check collision between the arrow's heart tip and the big target heart
        if (distToSegment(heartPos.x, heartPos.y, prevTipX, prevTipY, nextTipX, nextTipY) <= hitRadius) {
          blowUpHeart();
          return;
        }

        // Missed and left screen → gently reload a fresh arrow onto the bow
        if (nextTipX < -120 || nextTipX > vp.w + 120 || nextTipY < -120 || nextTipY > vp.h + 120) {
          setFlyingArrow(null);
          later(() => {
            setAngle(restAngle);
            setLockedOn(true);
            setArrowLoaded(true);
          }, 260);
          return;
        }

        setFlyingArrow({ x: ax, y: ay, angle: shotAngle });
        rafRef.current = requestAnimationFrame(step);
      };
      rafRef.current = requestAnimationFrame(step);
    },
    [arrowLoaded, heartPhase, bowPos, heartPos, heartSize, vp.w, vp.h, blowUpHeart, later, restAngle],
  );

  /** Auto-draw & shoot straight into the heart (for tap / keyboard accessibility) */
  const autoShootHeart = useCallback(() => {
    if (!arrowLoaded || heartPhase !== 'idle') return;
    music.unlock();
    const targetAngle = Math.atan2(heartPos.y - bowPos.y, heartPos.x - bowPos.x);
    setAngle(targetAngle);
    setLockedOn(true);

    if (reduced) {
      fireArrow(targetAngle, 80);
      return;
    }

    const t0 = performance.now();
    const drawAnim = (now: number) => {
      const k = Math.min(1, (now - t0) / 240);
      const eased = 1 - Math.pow(1 - k, 3);
      setPull(eased * 82);
      if (k < 1) {
        requestAnimationFrame(drawAnim);
      } else {
        fireArrow(targetAngle, 82);
      }
    };
    requestAnimationFrame(drawAnim);
  }, [arrowLoaded, heartPhase, music, heartPos, bowPos, reduced, fireArrow]);

  // ── Pointer handlers (drag anywhere on the stage or bow to pull & aim) ──
  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (!arrowLoaded || heartPhase !== 'idle') return;
    music.unlock();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStart.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    liveAim.current = { angle: restAngle, pull: 0 };
    setPull(0);
    setAngle(restAngle);
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragStart.current || !arrowLoaded || heartPhase !== 'idle') return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    const rawDist = Math.hypot(dx, dy);

    // Rubber-band resistance near MAX_PULL
    const clampedPull =
      rawDist <= MAX_PULL ? rawDist : Math.min(MAX_PULL * 1.18, MAX_PULL + (rawDist - MAX_PULL) * 0.16);
    setPull(clampedPull);
    liveAim.current.pull = clampedPull;

    if (rawDist > 10) {
      // Slingshot / bow physics: pulling down-left aims up-right
      let aim = Math.atan2(-dy, -dx);
      const diffToHeart = normalizeAngleDiff(aim, restAngle);
      // Gentle magnetic aim-assist when aimed close to the heart
      if (Math.abs(diffToHeart) < 0.22) {
        aim -= diffToHeart * 0.35;
      }
      setLockedOn(Math.abs(normalizeAngleDiff(aim, restAngle)) < 0.22);
      setAngle(aim);
      liveAim.current.angle = aim;
    } else {
      setAngle(restAngle);
      liveAim.current.angle = restAngle;
      setLockedOn(true);
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragStart.current) return;
    const elapsed = performance.now() - dragStart.current.t;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    dragStart.current = null;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (!arrowLoaded || heartPhase !== 'idle') return;
    const rawDist = Math.hypot(dx, dy);

    const finalPull = liveAim.current.pull;
    const finalAngle = liveAim.current.angle;

    if (rawDist < TAP_DISTANCE && elapsed < TAP_TIME) {
      // Quick tap fallback → auto-draw & shoot dead-centre!
      autoShootHeart();
    } else if (finalPull >= FIRE_THRESHOLD) {
      music.unlock();
      fireArrow(finalAngle, finalPull);
    } else {
      // Pulled too short → elastic snap-back
      const p0 = finalPull;
      const t0 = performance.now();
      const snap = (now: number) => {
        const k = (now - t0) / 240;
        if (k >= 1) {
          setPull(0);
          liveAim.current.pull = 0;
          setAngle(restAngle);
          liveAim.current.angle = restAngle;
          setLockedOn(true);
          return;
        }
        const cur = p0 * Math.exp(-k * 5) * Math.cos(k * Math.PI * 2.5);
        setPull(cur);
        liveAim.current.pull = cur;
        requestAnimationFrame(snap);
      };
      requestAnimationFrame(snap);
    }
  };

  // Bow deformation parameters derived from current `pull`
  const p = Math.min(1.15, pull / MAX_PULL);
  const tipX = -7 - p * 15; // limb tips bend back as bow is drawn
  const tipY = 54 - p * 4;
  const gripX = 11 - p * 2.5;
  const nockX = -10 - pull * 0.72;
  const angleDeg = (angle * 180) / Math.PI;

  return (
    <motion.section
      ref={sectionRef}
      className={`bg-warm ${contained ? 'absolute pt-4 pb-3 lg:pt-9 lg:pb-4' : 'fixed'} inset-0 z-30 flex flex-col items-center justify-between overflow-hidden touch-none select-none ${
        !contained
          ? hasTopControls
            ? 'pt-[max(74px,calc(env(safe-area-inset-top)+68px))] sm:pt-[max(8dvh,calc(env(safe-area-inset-top)+44px))]'
            : 'pt-[max(8dvh,calc(env(safe-area-inset-top)+44px))]'
          : ''
      }`}
      style={
        contained
          ? undefined
          : {
              paddingBottom: 'max(6dvh, calc(env(safe-area-inset-bottom) + 24px))',
            }
      }
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45 } }}
      aria-label="Opening bow and target scene"
    >
      {/* Top kicker */}
      <motion.p
        className="font-body text-wine-soft pointer-events-none relative z-10 px-6 text-center text-[clamp(1rem,3.6vw,1.22rem)] italic tracking-wide"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: heartPhase === 'exploded' ? 0 : 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.8 }}
      >
        {t.pullTitle}
      </motion.p>

      {/* ── Target Big Glossy Heart (centre-upper) ───────────────────────── */}
      <div
        className="pointer-events-none absolute"
        style={{
          left: heartPos.x,
          top: heartPos.y,
          transform: 'translate(-50%, -50%)',
          width: heartSize,
          height: heartSize,
        }}
      >
        {/* Warm radial blush halo (brightens when bow is locked on target!) */}
        <div
          aria-hidden
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-300"
          style={{
            width: heartSize * (lockedOn && pull > 8 ? 2.85 : 2.55),
            height: heartSize * (lockedOn && pull > 8 ? 2.85 : 2.55),
            background:
              lockedOn && pull > 8
                ? 'radial-gradient(circle, rgba(244,115,140,.65) 0%, rgba(251,196,204,.42) 38%, rgba(255,244,234,0) 70%)'
                : 'radial-gradient(circle, rgba(247,140,160,.52) 0%, rgba(251,200,205,.32) 36%, rgba(255,244,234,0) 68%)',
            filter: 'blur(6px)',
            opacity: heartPhase === 'exploded' ? 0 : 1,
          }}
        />

        {/* Subtle golden target ring when pulling & aimed on target */}
        {dragging && pull > 14 && lockedOn && heartPhase === 'idle' && (
          <motion.div
            aria-hidden
            className="border-gold/60 absolute -inset-3 rounded-full border-2 border-dashed"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: [1, 1.06, 1], opacity: 0.75 }}
            transition={{ duration: 1.1, repeat: Infinity }}
          />
        )}

        {/* The Big Heart itself (pulses idle → swells on arrow hit → pops!) */}
        {heartPhase !== 'exploded' && (
          <motion.div
            initial={{ scale: 0.55, opacity: 0 }}
            animate={
              heartPhase === 'swelling'
                ? {
                    scale: [1, 1.48, 1.62],
                    rotate: [0, -6, 6, -4, 0],
                    filter: 'brightness(1.25)',
                  }
                : reduced
                  ? { scale: 1, opacity: 1 }
                  : { scale: [1, 1.06, 0.98, 1], opacity: 1 }
            }
            transition={
              heartPhase === 'swelling'
                ? { duration: 0.16, ease: 'easeOut' }
                : {
                    scale: { duration: 1.45, repeat: Infinity, ease: 'easeInOut' },
                    opacity: { duration: 0.5 },
                  }
            }
          >
            <TargetIcon
              occasion={wish.occasion}
              size={heartSize}
              className="drop-shadow-[0_18px_30px_rgba(122,31,43,0.3)]"
            />
          </motion.div>
        )}

        {/* ── Occasion-Matched Blow-Up Shards & Shockwave Rings ──────────── */}
        {heartPhase === 'exploded' && (
          <div aria-hidden className="pointer-events-none absolute top-1/2 left-1/2">
            {/* Expanding occasion-colored shockwave rings */}
            <motion.div
              className="absolute -top-12 -left-12 h-24 w-24 rounded-full border-4"
              style={{ borderColor: burstTheme.ringPrimary }}
              initial={{ scale: 0.4, opacity: 1 }}
              animate={{ scale: 4.5, opacity: 0 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
            />
            <motion.div
              className="absolute -top-10 -left-10 h-20 w-20 rounded-full border-2"
              style={{ borderColor: burstTheme.ringSecondary }}
              initial={{ scale: 0.3, opacity: 1 }}
              animate={{ scale: 3.6, opacity: 0 }}
              transition={{ duration: 0.55, delay: 0.05, ease: 'easeOut' }}
            />

            {/* 22 occasion-themed particles blasting outward */}
            {shards.map((s) => (
              <motion.div
                key={s.id}
                className="absolute"
                style={{ left: -s.size / 2, top: -s.size / 2 }}
                initial={{ x: 0, y: 0, scale: 0.4, rotate: 0, opacity: 1 }}
                animate={{
                  x: s.dx,
                  y: s.dy,
                  scale: [0.5, 1.15, 0.7],
                  rotate: s.rot,
                  opacity: [1, 1, 0],
                }}
                transition={{ duration: 0.75, delay: s.delay, ease: [0.16, 0.84, 0.3, 1] }}
              >
                <BurstShard occasion={wish.occasion} index={s.id} size={s.size} tone={s.tone} />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Accessible keyboard focus target positioned over the bow (no transform conflict) */}
      {heartPhase !== 'exploded' && (
        <button
          type="button"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              autoShootHeart();
            }
          }}
          aria-label="Bow aimed at the target. Drag back and release to shoot, or press Enter."
          className="absolute z-35 h-36 w-36 cursor-grab rounded-full bg-transparent active:cursor-grabbing"
          style={{ left: bowPos.x - 72, top: bowPos.y - 72 }}
        />
      )}

      {/* ── Unified World-Space SVG: Bow + Dotted Sight Line + Flying Arrow ──
          Rendering both the bow/sight-line and the flying arrow in the exact
          same viewport SVG guarantees 0px / 0° alignment along the dotted line. */}
      <motion.svg
        aria-hidden
        viewBox={`0 0 ${vp.w} ${vp.h}`}
        width={vp.w}
        height={vp.h}
        className="pointer-events-none absolute inset-0 z-32 h-full w-full overflow-visible"
        initial={{ opacity: 0 }}
        animate={{ opacity: heartPhase === 'exploded' ? 0 : 1 }}
        transition={{ duration: 0.35 }}
      >
        <defs>
          <linearGradient id={bowWoodId} x1="0" y1="-60" x2="0" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#d8a23b" />
            <stop offset="0.22" stopColor="#9c4850" />
            <stop offset="0.5" stopColor="#7a2632" />
            <stop offset="0.78" stopColor="#9c4850" />
            <stop offset="1" stopColor="#d8a23b" />
          </linearGradient>
        </defs>

        {/* Cupid Bow & Nocked Arrow anchored directly at (bowPos.x, bowPos.y) */}
        <g
          transform={`translate(${bowPos.x} ${bowPos.y}) rotate(${angleDeg.toFixed(2)})`}
          style={{ filter: 'drop-shadow(0 10px 18px rgba(122,31,43,0.18))' }}
        >
          {/* Aiming trajectory dots along y = 0 (exact flight ray of the arrow!) */}
          {arrowLoaded && pull > 4 && (
            <g>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
                const dist = nockX + ARROW_LEN + 18 + i * (20 + p * 12);
                const r = Math.max(1.4, 3.4 - i * 0.24);
                return (
                  <circle
                    key={i}
                    cx={dist}
                    cy={0}
                    r={r}
                    fill={lockedOn ? '#d94452' : '#c9962b'}
                    opacity={Math.max(0.12, (0.76 - i * 0.08) * Math.min(1, pull / 26))}
                  />
                );
              })}
            </g>
          )}

          {/* Bowstring (taut V from upper tip → nock → lower tip) */}
          <polyline
            points={`${tipX.toFixed(1)},${(-tipY).toFixed(1)} ${nockX.toFixed(1)},0 ${tipX.toFixed(1)},${tipY.toFixed(1)}`}
            fill="none"
            stroke="#b85a62"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Recurve Bow Limbs */}
          <path
            d={`M ${tipX.toFixed(1)} ${(-tipY).toFixed(1)} C ${(tipX + 12).toFixed(1)} ${(-tipY + 10).toFixed(1)}, ${(gripX + 10).toFixed(1)} -24, ${gripX.toFixed(1)} 0 C ${(gripX + 10).toFixed(1)} 24, ${(tipX + 12).toFixed(1)} ${(tipY - 10).toFixed(1)}, ${tipX.toFixed(1)} ${tipY.toFixed(1)}`}
            fill="none"
            stroke={`url(#${bowWoodId})`}
            strokeWidth="5.2"
            strokeLinecap="round"
          />
          {/* Gold centre grip wrap & recurve tip beads */}
          <rect x={gripX - 3.2} y={-7} width={6.4} height={14} rx={2.5} fill="#e6b74f" stroke="#9e6f1a" strokeWidth="0.8" />
          <circle cx={tipX} cy={-tipY} r="3.2" fill="#e6b74f" />
          <circle cx={tipX} cy={tipY} r="3.2" fill="#e6b74f" />

          {/* Nocked Arrow (while loaded) */}
          {arrowLoaded && <ArrowGraphic tailX={nockX} />}

          {/* Glowing rose nock knot at string vertex */}
          <circle cx={nockX} cy={0} r="4.5" fill="#e6475e" opacity="0.9" />
          <circle cx={nockX} cy={0} r="8" fill="#f47f98" opacity="0.28" />
        </g>

        {/* Flying Arrow in the exact same coordinate space (zero jump, rides straight down the dotted line) */}
        {flyingArrow && (
          <g
            transform={`translate(${flyingArrow.x.toFixed(1)} ${flyingArrow.y.toFixed(1)}) rotate(${((flyingArrow.angle * 180) / Math.PI).toFixed(2)})`}
          >
            <ArrowGraphic tailX={0} />
          </g>
        )}
      </motion.svg>

      {/* Bottom instructions */}
      <motion.div
        className="pointer-events-none relative z-10 flex flex-col items-center gap-1.5 px-4 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: heartPhase === 'exploded' ? 0 : 1 }}
        transition={{ delay: 0.7, duration: 0.8 }}
      >
        <p className="font-display text-wine-soft text-[0.78rem] font-medium tracking-[0.32em] uppercase">
          {t.pullHint}
        </p>
        <p className="font-body text-muted text-sm italic opacity-85">{t.pullTapHint}</p>
      </motion.div>

      {/* Crimson explosion bloom that washes smoothly into Scene 2 ("Happy Birthday" splash) */}
      {heartPhase === 'exploded' && !reduced && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute z-40 rounded-full"
          style={{
            left: heartPos.x - 45,
            top: heartPos.y - 45,
            width: 90,
            height: 90,
            background: burstTheme.washGradient,
          }}
          initial={{ scale: 0, opacity: 0.9 }}
          animate={{ scale: 42, opacity: 1 }}
          transition={{ delay: 0.28, duration: 0.68, ease: [0.45, 0, 0.25, 1] }}
        />
      )}
    </motion.section>
  );
}

/** Reusable arrow SVG group pointing along +X from `tailX` to `tailX + ARROW_LEN`. */
function ArrowGraphic({ tailX }: { tailX: number }) {
  const tipX = tailX + ARROW_LEN;
  return (
    <g>
      {/* Rose feather fletching */}
      <path
        d={`M ${tailX + 2} 0 L ${tailX - 5} -7 L ${tailX + 11} -7 L ${tailX + 16} 0 Z`}
        fill="#ea6379"
      />
      <path
        d={`M ${tailX + 2} 0 L ${tailX - 5} 7 L ${tailX + 11} 7 L ${tailX + 16} 0 Z`}
        fill="#d14258"
      />
      {/* Golden-wood shaft */}
      <line
        x1={tailX}
        y1={0}
        x2={tipX - 8}
        y2={0}
        stroke="#b9802c"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <line
        x1={tailX + 4}
        y1={-0.7}
        x2={tipX - 10}
        y2={-0.7}
        stroke="#f3d285"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Heart-shaped glossy arrowhead pointing right (+X) */}
      <g transform={`translate(${tipX - 4} 0) rotate(-90) scale(0.72) translate(-16 -16)`}>
        <use href="#heart-rose" width="32" height="32" />
      </g>
    </g>
  );
}
