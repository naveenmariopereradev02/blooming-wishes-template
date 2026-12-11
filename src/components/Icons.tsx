/**
 * Small inline icons (no icon library needed → smaller bundle).
 */
type P = { className?: string; size?: number };

export const GiftIcon = ({ className, size = 20 }: P) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="8" width="18" height="4" rx="1" />
    <path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
    <path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" />
  </svg>
);

export const CloseIcon = ({ className, size = 20 }: P) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const ChevronIcon = ({ className, size = 22, dir = 'right' }: P & { dir?: 'left' | 'right' | 'down' }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
    style={{ transform: dir === 'left' ? 'rotate(180deg)' : dir === 'down' ? 'rotate(90deg)' : undefined }}
  >
    <path d="M9 6l6 6-6 6" />
  </svg>
);

export const SoundIcon = ({ className, size = 20, muted }: P & { muted?: boolean }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor" fillOpacity=".15" />
    {muted ? (
      <path d="M16 9l5 6M21 9l-5 6" />
    ) : (
      <>
        <path d="M15.5 8.5a5 5 0 0 1 0 7" />
        <path d="M18.5 5.5a9 9 0 0 1 0 13" />
      </>
    )}
  </svg>
);

/** Illustrated gift box for the popup (red box, gold ribbon). */
export const GiftArt = ({ className, size = 64 }: P) => (
  <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden>
    <defs>
      <linearGradient id="gbox" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f0606f" />
        <stop offset="1" stopColor="#c22d48" />
      </linearGradient>
      <linearGradient id="glid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ff7b8a" />
        <stop offset="1" stopColor="#d94452" />
      </linearGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffe08a" />
        <stop offset="1" stopColor="#e0a52e" />
      </linearGradient>
    </defs>
    <rect x="10" y="28" width="44" height="30" rx="4" fill="url(#gbox)" />
    <rect x="7" y="20" width="50" height="11" rx="3" fill="url(#glid)" />
    <rect x="28" y="20" width="8" height="38" fill="url(#gold)" />
    <path d="M32 20c-4-9-15-11-15-4 0 4 7 5 15 4zM32 20c4-9 15-11 15-4 0 4-7 5-15 4z" fill="url(#gold)" />
    <rect x="10" y="31" width="44" height="3" fill="#000" opacity=".08" />
    <ellipse cx="17" cy="23" rx="5" ry="1.4" fill="#fff" opacity=".35" />
  </svg>
);
