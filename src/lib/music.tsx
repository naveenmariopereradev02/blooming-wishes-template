/**
 * music.tsx – continuous, gapless looping background music controller.
 * • Supports the 4 bundled CC0 tracks (`/music/*.m4a`), self-hosted `/music.mp3`,
 *   silent `'none'`, and optional local `.mp3` previews.
 * • Starts on first user gesture (browser autoplay policy) with a smooth fade-in
 *   and loops infinitely at the hardware audio-thread level until muted or closed.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { config } from '../config';
import type { MusicTrackId } from '../types/wish';
import { getTrack, resolveTrackSrc } from './tracks';
import { useWish } from './wish';

interface MusicCtx {
  available: boolean;
  playing: boolean;
  muted: boolean;
  loading: boolean;
  /** Non-null when a local custom `.mp3` file is loaded (takes precedence over bundled track locally). */
  customTrackName: string | null;
  error: string | null;
  unlock: () => void;
  start: () => void;
  toggleMute: () => void;
  /** Selects a bundled track (or 'none') and starts previewing it on user gesture. */
  previewTrack: (id: MusicTrackId) => void;
  loadCustomFile: (file: File) => Promise<void>;
  clearCustomFile: () => void;
}

const Ctx = createContext<MusicCtx | null>(null);

export function MusicProvider({ children }: { children: ReactNode }) {
  const { wish } = useWish();

  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const bufferCacheRef = useRef<Map<string, AudioBuffer>>(new Map());
  const bufferRef = useRef<AudioBuffer | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const fallbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const customObjectUrlRef = useRef<string | null>(null);
  const customActiveRef = useRef(false);

  const wantPlayRef = useRef(false);
  const startedRef = useRef(false);
  const mutedRef = useRef(false);

  const [available, setAvailable] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [customTrackName, setCustomTrackName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  /** Stops active Web Audio source and fallback audio cleanly without closing AudioContext. */
  const stopPlayback = useCallback(() => {
    try {
      sourceRef.current?.stop();
      sourceRef.current?.disconnect();
    } catch {
      /* already stopped */
    }
    sourceRef.current = null;
    if (fallbackAudioRef.current) {
      fallbackAudioRef.current.pause();
      fallbackAudioRef.current.currentTime = 0;
    }
    startedRef.current = false;
    setPlaying(false);
  }, []);

  /** Ensures AudioContext + GainNode exist. */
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

  /** Starts the infinite hardware-level loop with a smooth 0.9s volume fade-in. */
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
    src.loop = true;
    src.loopStart = 0;
    src.loopEnd = buf.duration;
    src.connect(gain);

    const now = ctx.currentTime;
    const target = mutedRef.current ? 0 : config.music.volume;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(mutedRef.current ? 0 : 0.02, now);
    gain.gain.linearRampToValueAtTime(target, now + 0.9);

    src.start(0);
    sourceRef.current = src;
    setPlaying(true);
  }, [ensureAudioContext]);

  /** Loads and decodes a URL-based track (bundled `.m4a` or self-hosted `/music.mp3`). */
  const loadTrackFromUrl = useCallback(
    async (src: string, isCancelled: () => boolean) => {
      setError(null);
      const cached = bufferCacheRef.current.get(src);
      if (cached) {
        bufferRef.current = cached;
        fallbackAudioRef.current = null;
        setAvailable(true);
        setLoading(false);
        launchBufferLoop();
        return;
      }

      setLoading(true);
      try {
        const res = await fetch(src);
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (!res.ok || ct.includes('text/html')) {
          throw new Error('Missing audio file');
        }
        const raw = await res.arrayBuffer();
        if (isCancelled()) return;

        const ctx = ensureAudioContext();
        if (ctx) {
          const decoded = await ctx.decodeAudioData(raw.slice(0));
          if (isCancelled()) return;
          bufferCacheRef.current.set(src, decoded);
          bufferRef.current = decoded;
          fallbackAudioRef.current = null;
          setAvailable(true);
          setLoading(false);
          launchBufferLoop();
        } else {
          const a = new Audio(src);
          a.loop = true;
          a.volume = config.music.volume;
          a.muted = mutedRef.current;
          a.addEventListener('ended', () => {
            a.currentTime = 0;
            a.play().catch(() => {});
          });
          fallbackAudioRef.current = a;
          bufferRef.current = null;
          setAvailable(true);
          setLoading(false);
          if (wantPlayRef.current && !startedRef.current) {
            startedRef.current = true;
            a.play()
              .then(() => setPlaying(true))
              .catch(() => {
                startedRef.current = false;
              });
          }
        }
      } catch {
        if (!isCancelled()) {
          bufferRef.current = null;
          fallbackAudioRef.current = null;
          setAvailable(false);
          setLoading(false);
        }
      }
    },
    [ensureAudioContext, launchBufferLoop],
  );

  // Sync loaded audio track whenever `wish.musicTrackId` changes (unless a local custom MP3 is active)
  const resolvedSrc = resolveTrackSrc(wish.musicTrackId, config.music.enabled ? config.music.src : null);
  useEffect(() => {
    if (customActiveRef.current) return;
    let cancelled = false;
    stopPlayback();

    if (!resolvedSrc) {
      bufferRef.current = null;
      fallbackAudioRef.current = null;
      setAvailable(false);
      setLoading(false);
      return;
    }

    void loadTrackFromUrl(resolvedSrc, () => cancelled);
    return () => {
      cancelled = true;
    };
  }, [resolvedSrc, loadTrackFromUrl, stopPlayback]);

  // Clean up on provider unmount
  useEffect(() => {
    return () => {
      stopPlayback();
      if (customObjectUrlRef.current) {
        URL.revokeObjectURL(customObjectUrlRef.current);
        customObjectUrlRef.current = null;
      }
      fallbackAudioRef.current = null;
      ctxRef.current?.close().catch(() => {});
      ctxRef.current = null;
    };
  }, [stopPlayback]);

  /** Unlocks mobile browser audio during the first user gesture (autoplay policy). */
  const unlock = useCallback(() => {
    const ctx = ensureAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }, [ensureAudioContext]);

  /** Starts the active track with fade-in and loops continuously until muted or closed. */
  const start = useCallback(() => {
    if (startedRef.current) return;
    if (!available && !bufferRef.current && !fallbackAudioRef.current && !resolvedSrc) return;
    wantPlayRef.current = true;

    if (bufferRef.current) {
      launchBufferLoop();
      return;
    }

    const a = fallbackAudioRef.current;
    if (a) {
      startedRef.current = true;
      a.loop = true;
      a.muted = mutedRef.current;
      a.play()
        .then(() => setPlaying(true))
        .catch(() => {
          startedRef.current = false;
        });
    }
  }, [available, resolvedSrc, launchBufferLoop]);

  /** Called directly on a Studio track-pill click (user gesture) to switch & audition immediately. */
  const previewTrack = useCallback(
    (id: MusicTrackId) => {
      if (customActiveRef.current) {
        customActiveRef.current = false;
        setCustomTrackName(null);
        if (customObjectUrlRef.current) {
          URL.revokeObjectURL(customObjectUrlRef.current);
          customObjectUrlRef.current = null;
        }
      }
      setError(null);
      if (id === 'none') {
        wantPlayRef.current = false;
        stopPlayback();
        bufferRef.current = null;
        setAvailable(false);
        return;
      }
      const track = getTrack(id);
      if (!track) return;
      unlock();
      mutedRef.current = false;
      setMuted(false);
      wantPlayRef.current = true;
      if (resolvedSrc === track.src && bufferRef.current && !startedRef.current) {
        launchBufferLoop();
      }
    },
    [unlock, stopPlayback, resolvedSrc, launchBufferLoop],
  );

  /** Loads a user-picked `.mp3` file locally, loops it seamlessly, and starts playing. */
  const loadCustomFile = useCallback(
    async (file: File) => {
      const isMp3 =
        file.type === 'audio/mpeg' ||
        file.type === 'audio/mp3' ||
        file.name.toLowerCase().endsWith('.mp3');
      if (!isMp3) {
        setError('Please select a valid .mp3 audio file.');
        return;
      }

      setError(null);
      setLoading(true);
      stopPlayback();
      customActiveRef.current = true;

      if (customObjectUrlRef.current) {
        URL.revokeObjectURL(customObjectUrlRef.current);
        customObjectUrlRef.current = null;
      }

      try {
        const ctx = ensureAudioContext();
        if (ctx) {
          const raw = await file.arrayBuffer();
          const decoded = await ctx.decodeAudioData(raw.slice(0));
          bufferRef.current = decoded;
          fallbackAudioRef.current = null;
          setAvailable(true);
          setCustomTrackName(file.name);
          mutedRef.current = false;
          setMuted(false);
          wantPlayRef.current = true;
          launchBufferLoop();
          setLoading(false);
          return;
        }
      } catch {
        // Fall through to looping <audio> element if Web Audio decoding fails
      }

      try {
        const url = URL.createObjectURL(file);
        customObjectUrlRef.current = url;
        bufferRef.current = null;
        const a = new Audio(url);
        a.loop = true;
        a.volume = config.music.volume;
        a.muted = false;
        a.addEventListener('ended', () => {
          a.currentTime = 0;
          a.play().catch(() => {});
        });
        fallbackAudioRef.current = a;
        setAvailable(true);
        setCustomTrackName(file.name);
        mutedRef.current = false;
        setMuted(false);
        wantPlayRef.current = true;
        startedRef.current = true;
        await a.play();
        setPlaying(true);
      } catch {
        customActiveRef.current = false;
        setError('Could not play this MP3 file. Try another .mp3 track.');
        setCustomTrackName(null);
      } finally {
        setLoading(false);
      }
    },
    [ensureAudioContext, launchBufferLoop, stopPlayback],
  );

  /** Removes a local custom MP3 upload and restores any selected bundled track cleanly. */
  const clearCustomFile = useCallback(() => {
    stopPlayback();
    customActiveRef.current = false;
    if (customObjectUrlRef.current) {
      URL.revokeObjectURL(customObjectUrlRef.current);
      customObjectUrlRef.current = null;
    }
    fallbackAudioRef.current = null;
    bufferRef.current = null;
    wantPlayRef.current = false;
    setCustomTrackName(null);
    setError(null);
    if (resolvedSrc) {
      void loadTrackFromUrl(resolvedSrc, () => customActiveRef.current);
    } else {
      setAvailable(false);
    }
  }, [stopPlayback, resolvedSrc, loadTrackFromUrl]);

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

    if (ctx && gain && sourceRef.current) {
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
    <Ctx.Provider
      value={{
        available,
        playing,
        muted,
        loading,
        customTrackName,
        error,
        unlock,
        start,
        toggleMute,
        previewTrack,
        loadCustomFile,
        clearCustomFile,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useMusic() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useMusic must be used inside <MusicProvider>');
  return ctx;
}
