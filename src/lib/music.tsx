/**
 * music.tsx – cross-browser looping background music controller.
 * • Uses a single persistent HTML5 `<audio>` element backed by in-memory `blob:` URLs
 *   plus `navigator.audioSession.type = 'playback'` (iOS 17+ WebKit).
 *   - Plays even when the iPhone hardware Silent/Ringer Switch is ON.
 *   - Bypasses AVFoundation Range/206 requirements on static hosts (like Cloudflare Workers).
 *   - Unlocks synchronously on first user gesture with a tiny 0.1s silent WAV.
 * • Supports the 4 bundled CC0 tracks (`/music/*.m4a`), self-hosted `/music.mp3`,
 *   and silent `'none'`.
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
  unlock: () => void;
  start: () => void;
  toggleMute: () => void;
  /** Selects a bundled track (or 'none') and starts previewing it on user gesture. */
  previewTrack: (id: MusicTrackId) => void;
}

const Ctx = createContext<MusicCtx | null>(null);

/** Requests the iOS 'playback' audio session so audio plays even with the Silent Switch ON. */
function setPlaybackAudioSession() {
  try {
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) {
      nav.audioSession.type = 'playback';
    }
  } catch {
    /* unsupported or restricted */
  }
}

/** Creates a valid 0.1s 16-bit mono PCM silent WAV Blob URL for synchronous iOS unlock. */
function createSilentWavBlobUrl(): string {
  const sampleRate = 22050;
  const numSamples = 2205; // 0.1s
  const dataSize = numSamples * 2;
  const buf = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buf);

  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeAscii(36, 'data');
  view.setUint32(40, dataSize, true);
  // Remaining sample bytes default to 0 (silence)

  const blob = new Blob([buf], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}

export function MusicProvider({ children }: { children: ReactNode }) {
  const { wish } = useWish();

  const resolvedSrc = resolveTrackSrc(wish.musicTrackId, config.music.enabled ? config.music.src : null);
  const resolvedSrcRef = useRef<string | null>(resolvedSrc);
  resolvedSrcRef.current = resolvedSrc;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobCacheRef = useRef<Map<string, string>>(new Map());
  const silentUrlRef = useRef<string | null>(null);
  const currentBlobUrlRef = useRef<string | null>(null);
  const activeTrackSrcRef = useRef<string | null>(null);
  const isSilentSrcRef = useRef(false);

  const unlockedRef = useRef(false);
  const wantPlayRef = useRef(false);
  const mutedRef = useRef(false);
  const playingRef = useRef(false);

  const [available, setAvailable] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [loading, setLoading] = useState(false);

  const setPlayingState = useCallback((next: boolean) => {
    playingRef.current = next;
    setPlaying(next);
  }, []);

  /** Lazily creates the single persistent HTML5 <audio> element with iOS-friendly attributes. */
  const ensureAudio = useCallback(() => {
    if (audioRef.current) return audioRef.current;
    const a = new Audio();
    a.loop = true;
    a.preload = 'auto';
    a.volume = config.music.volume;
    a.setAttribute('playsinline', '');
    a.setAttribute('webkit-playsinline', '');

    a.addEventListener('playing', () => {
      if (!isSilentSrcRef.current && !a.muted) {
        unlockedRef.current = true;
        setPlayingState(true);
      }
    });

    a.addEventListener('pause', () => {
      if (!isSilentSrcRef.current) {
        setPlayingState(false);
      }
    });

    a.addEventListener('ended', () => {
      if (!isSilentSrcRef.current && wantPlayRef.current && !mutedRef.current) {
        try {
          a.currentTime = 0;
        } catch {
          /* ignore seek error */
        }
        a.play().catch(() => {});
      }
    });

    a.addEventListener('error', () => {
      if (!isSilentSrcRef.current) {
        setPlayingState(false);
      }
    });

    audioRef.current = a;
    return a;
  }, [setPlayingState]);

  /** Assigns a cached `blob:` URL to the persistent audio element and plays it if unmuted. */
  const playTrackBlob = useCallback(
    (trackUrl: string, blobUrl: string, resetTime: boolean) => {
      setPlaybackAudioSession();
      const a = ensureAudio();

      if (activeTrackSrcRef.current !== trackUrl || isSilentSrcRef.current || a.src !== blobUrl) {
        isSilentSrcRef.current = false;
        activeTrackSrcRef.current = trackUrl;
        a.src = blobUrl;
        a.loop = true;
      } else if (resetTime) {
        try {
          a.currentTime = 0;
        } catch {
          /* ignore seek error */
        }
      }

      a.muted = mutedRef.current;
      a.volume = config.music.volume;

      if (mutedRef.current) {
        a.pause();
        setPlayingState(false);
        return;
      }

      a.play()
        .then(() => {
          unlockedRef.current = true;
          if (wantPlayRef.current && !mutedRef.current && !isSilentSrcRef.current) {
            setPlayingState(true);
          }
        })
        .catch(() => {
          setPlayingState(false);
        });
    },
    [ensureAudio, setPlayingState],
  );

  /** Fetches a track into an in-memory `blob:` URL (bypassing Range/206 issues on iOS). */
  const loadTrackFromUrl = useCallback(
    async (src: string, isCancelled: () => boolean) => {
      const cached = blobCacheRef.current.get(src);
      if (cached) {
        currentBlobUrlRef.current = cached;
        setAvailable(true);
        setLoading(false);
        if (wantPlayRef.current && !mutedRef.current) {
          const alreadyPlayingThis =
            activeTrackSrcRef.current === src && !isSilentSrcRef.current && audioRef.current && !audioRef.current.paused;
          if (!alreadyPlayingThis) {
            playTrackBlob(src, cached, activeTrackSrcRef.current !== src);
          }
        }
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
        const mime = src.toLowerCase().endsWith('.mp3') ? 'audio/mpeg' : 'audio/mp4';
        const blobUrl = URL.createObjectURL(new Blob([raw], { type: mime }));
        blobCacheRef.current.set(src, blobUrl);

        if (isCancelled()) return;

        currentBlobUrlRef.current = blobUrl;
        setAvailable(true);
        setLoading(false);
        if (wantPlayRef.current && !mutedRef.current) {
          playTrackBlob(src, blobUrl, true);
        }
      } catch {
        if (!isCancelled()) {
          currentBlobUrlRef.current = null;
          setAvailable(false);
          setLoading(false);
        }
      }
    },
    [playTrackBlob],
  );

  // Sync loaded audio track whenever `resolvedSrc` changes
  useEffect(() => {
    let cancelled = false;

    if (!resolvedSrc) {
      if (audioRef.current) {
        isSilentSrcRef.current = false;
        audioRef.current.pause();
      }
      activeTrackSrcRef.current = null;
      currentBlobUrlRef.current = null;
      setPlayingState(false);
      setAvailable(false);
      setLoading(false);
      return;
    }

    if (audioRef.current && !isSilentSrcRef.current && activeTrackSrcRef.current && activeTrackSrcRef.current !== resolvedSrc) {
      audioRef.current.pause();
      setPlayingState(false);
    }

    void loadTrackFromUrl(resolvedSrc, () => cancelled);
    return () => {
      cancelled = true;
    };
  }, [resolvedSrc, loadTrackFromUrl, setPlayingState]);

  // Clean up object URLs and audio element on provider unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current.load();
        audioRef.current = null;
      }
      if (silentUrlRef.current) {
        URL.revokeObjectURL(silentUrlRef.current);
        silentUrlRef.current = null;
      }
      blobCacheRef.current.forEach((u) => URL.revokeObjectURL(u));
      blobCacheRef.current.clear();
    };
  }, []);

  /** Synchronously unlocks the persistent <audio> element during a user gesture on iOS WebKit. */
  const unlock = useCallback(() => {
    setPlaybackAudioSession();
    if (unlockedRef.current) return;

    const a = ensureAudio();
    if (!silentUrlRef.current) {
      silentUrlRef.current = createSilentWavBlobUrl();
    }

    isSilentSrcRef.current = true;
    a.loop = false;
    a.muted = false;
    a.src = silentUrlRef.current;

    a.play()
      .then(() => {
        unlockedRef.current = true;
        if (
          isSilentSrcRef.current &&
          wantPlayRef.current &&
          !mutedRef.current &&
          currentBlobUrlRef.current &&
          resolvedSrcRef.current
        ) {
          playTrackBlob(resolvedSrcRef.current, currentBlobUrlRef.current, true);
        }
      })
      .catch(() => {
        /* browser still blocked playback until next gesture */
      });
  }, [ensureAudio, playTrackBlob]);

  /** Starts the active track (called on arrow impact) and loops continuously. */
  const start = useCallback(() => {
    wantPlayRef.current = true;
    mutedRef.current = false;
    setMuted(false);

    if (currentBlobUrlRef.current && resolvedSrcRef.current) {
      playTrackBlob(resolvedSrcRef.current, currentBlobUrlRef.current, true);
    }
  }, [playTrackBlob]);

  /** Called directly on a Studio track-pill click (user gesture) to switch & audition immediately. */
  const previewTrack = useCallback(
    (id: MusicTrackId) => {
      if (id === 'none') {
        wantPlayRef.current = false;
        if (audioRef.current) {
          isSilentSrcRef.current = false;
          audioRef.current.pause();
        }
        activeTrackSrcRef.current = null;
        setPlayingState(false);
        setAvailable(false);
        return;
      }

      const track = getTrack(id);
      if (!track) return;

      setPlaybackAudioSession();
      mutedRef.current = false;
      setMuted(false);
      wantPlayRef.current = true;

      const cached = blobCacheRef.current.get(track.src);
      if (cached) {
        currentBlobUrlRef.current = cached;
        setAvailable(true);
        playTrackBlob(track.src, cached, true);
      } else {
        unlock();
      }
    },
    [playTrackBlob, setPlayingState, unlock],
  );

  /** Toggles mute/play synchronously inside the click gesture. */
  const toggleMute = useCallback(() => {
    setPlaybackAudioSession();

    if (!playingRef.current || mutedRef.current) {
      mutedRef.current = false;
      setMuted(false);
      wantPlayRef.current = true;

      if (currentBlobUrlRef.current && resolvedSrcRef.current) {
        playTrackBlob(resolvedSrcRef.current, currentBlobUrlRef.current, false);
      } else {
        unlock();
      }
      return;
    }

    mutedRef.current = true;
    setMuted(true);
    if (audioRef.current) {
      audioRef.current.muted = true;
      audioRef.current.pause();
    }
    setPlayingState(false);
  }, [playTrackBlob, setPlayingState, unlock]);

  return (
    <Ctx.Provider
      value={{
        available,
        playing,
        muted,
        loading,
        unlock,
        start,
        toggleMute,
        previewTrack,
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
