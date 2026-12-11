/**
 * music.tsx – continuous, gapless looping background music controller.
 * • Uses the Web Audio API (`AudioContext` + `AudioBufferSourceNode` with
 *   `source.loop = true`) so the 60-second MP3 is decoded into memory once and
 *   loops infinitely at the hardware audio-thread level — zero gap at 60s,
 *   never stops on gift popup or celebration, plays continuously until the
 *   browser tab/window is closed (unless muted via the top-right button).
 * • Falls back to a looping <audio> element if Web Audio is unavailable.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { config } from '../config';

interface MusicCtx {
  available: boolean;
  playing: boolean;
  muted: boolean;
  unlock: () => void;
  start: () => void;
  toggleMute: () => void;
}

const Ctx = createContext<MusicCtx | null>(null);

export function MusicProvider({ children }: { children: ReactNode }) {
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const bufferRef = useRef<AudioBuffer | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const fallbackAudioRef = useRef<HTMLAudioElement | null>(null);

  const wantPlayRef = useRef(false);
  const startedRef = useRef(false);
  const mutedRef = useRef(false);

  const [available, setAvailable] = useState(config.music.enabled);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  /** Ensures AudioContext + GainNode exist */
  const ensureAudioContext = useCallback(() => {
    if (ctxRef.current) return ctxRef.current;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    const ctx = new AudioCtx();
    const gain = ctx.createGain();
    gain.gain.value = config.music.volume;
    gain.connect(ctx.destination);
    ctxRef.current = ctx;
    gainRef.current = gain;
    return ctx;
  }, []);

  /** Starts the infinite hardware-level loop once both `wantPlayRef` and `bufferRef` are ready */
  const launchBufferLoop = useCallback(() => {
    if (startedRef.current || !wantPlayRef.current) return;
    const ctx = ensureAudioContext();
    const buf = bufferRef.current;
    const gain = gainRef.current;
    if (!ctx || !buf || !gain) return;

    startedRef.current = true;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true; // Infinite sample-accurate loop until tab is closed!
    src.loopStart = 0;
    src.loopEnd = buf.duration;
    src.connect(gain);

    const now = ctx.currentTime;
    const target = mutedRef.current ? 0 : config.music.volume;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(mutedRef.current ? 0 : 0.03, now);
    gain.gain.linearRampToValueAtTime(target, now + 0.9);

    src.start(0);
    sourceRef.current = src;
    setPlaying(true);
  }, [ensureAudioContext]);

  // Pre-fetch and decode `/music.mp3` into memory on load
  useEffect(() => {
    if (!config.music.enabled) return;
    let cancelled = false;

    fetch(config.music.src)
      .then((res) => {
        if (!res.ok || !(res.headers.get('content-type') || '').includes('audio')) {
          throw new Error('Missing audio file');
        }
        return res.arrayBuffer();
      })
      .then(async (raw) => {
        if (cancelled) return;
        const ctx = ensureAudioContext();
        if (ctx) {
          const decoded = await ctx.decodeAudioData(raw.slice(0));
          if (cancelled) return;
          bufferRef.current = decoded;
          // If the user already hit the heart while decoding finished, start immediately
          launchBufferLoop();
        } else {
          // Fallback for very old browsers without Web Audio API
          const a = new Audio(config.music.src);
          a.loop = true;
          a.volume = config.music.volume;
          a.addEventListener('ended', () => {
            a.currentTime = 0;
            a.play().catch(() => {});
          });
          fallbackAudioRef.current = a;
        }
      })
      .catch(() => {
        if (!cancelled) setAvailable(false);
      });

    return () => {
      cancelled = true;
      try {
        sourceRef.current?.stop();
        sourceRef.current?.disconnect();
      } catch {
        /* already stopped */
      }
      sourceRef.current = null;
      fallbackAudioRef.current?.pause();
      fallbackAudioRef.current = null;
      ctxRef.current?.close().catch(() => {});
      ctxRef.current = null;
    };
  }, [ensureAudioContext, launchBufferLoop]);

  /** Unlocks mobile browser audio during the bow pull/tap gesture. */
  const unlock = useCallback(() => {
    if (!available) return;
    const ctx = ensureAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }, [available, ensureAudioContext]);

  /** Starts the song on heart impact and loops infinitely until the browser closes. */
  const start = useCallback(() => {
    if (!available || startedRef.current) return;
    wantPlayRef.current = true;

    if (bufferRef.current) {
      launchBufferLoop();
      return;
    }

    // If Web Audio isn't supported, use fallback HTMLAudioElement
    const a = fallbackAudioRef.current;
    if (a) {
      startedRef.current = true;
      a.loop = true;
      a.play()
        .then(() => setPlaying(true))
        .catch(() => {
          startedRef.current = false;
        });
    }
  }, [available, launchBufferLoop]);

  const toggleMute = useCallback(() => {
    const ctx = ctxRef.current;
    const gain = gainRef.current;

    if (!startedRef.current) {
      mutedRef.current = false;
      setMuted(false);
      unlock();
      start();
      return;
    }

    const nextMuted = !mutedRef.current;
    mutedRef.current = nextMuted;
    setMuted(nextMuted);

    if (ctx && gain) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(nextMuted ? 0 : config.music.volume, now + 0.15);
    } else if (fallbackAudioRef.current) {
      fallbackAudioRef.current.muted = nextMuted;
    }
  }, [unlock, start]);

  return (
    <Ctx.Provider value={{ available, playing, muted, unlock, start, toggleMute }}>
      {children}
    </Ctx.Provider>
  );
}

export function useMusic() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useMusic must be used inside <MusicProvider>');
  return ctx;
}
