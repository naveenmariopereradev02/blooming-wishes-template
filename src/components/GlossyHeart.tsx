/**
 * Shared SVG <defs> for glossy hearts + a reusable <GlossyHeart/> component.
 * Mount <HeartDefs/> once (in App) – all hearts reference these gradients.
 */
export const HEART_PATH =
  'M16 28.5S3 20.7 3 11.6C3 7.4 6.2 4.5 9.9 4.5c2.6 0 4.7 1.4 6.1 3.5 1.4-2.1 3.5-3.5 6.1-3.5 3.7 0 6.9 2.9 6.9 7.1 0 9.1-13 16.9-13 16.9z';

export type HeartTone = 'pink' | 'orange' | 'yellow' | 'rose' | 'blush';

const STOPS: Record<HeartTone, [string, string, string]> = {
  pink: ['#ffd1da', '#f47f98', '#d9466a'],
  orange: ['#ffe0c2', '#f8a565', '#e2733a'],
  yellow: ['#fff3c4', '#f8d266', '#e5a92c'],
  rose: ['#ffd0d8', '#f45d76', '#c4243f'],
  blush: ['#fff0f2', '#f9b8c4', '#ea8aa0'],
};

export function HeartDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        {(Object.keys(STOPS) as HeartTone[]).map((tone) => (
          <radialGradient key={tone} id={`hg-${tone}`} cx="34%" cy="28%" r="80%">
            <stop offset="0" stopColor={STOPS[tone][0]} />
            <stop offset="0.5" stopColor={STOPS[tone][1]} />
            <stop offset="1" stopColor={STOPS[tone][2]} />
          </radialGradient>
        ))}
        {/* Each symbol = filled heart + specular highlight → glossy 3D look */}
        {(Object.keys(STOPS) as HeartTone[]).map((tone) => (
          <symbol key={tone} id={`heart-${tone}`} viewBox="0 0 32 32">
            <path d={HEART_PATH} fill={`url(#hg-${tone})`} />
            <ellipse cx="10.4" cy="10.2" rx="3.4" ry="2.1" fill="#fff" opacity="0.6" transform="rotate(-35 10.4 10.2)" />
            <ellipse cx="22.5" cy="9.6" rx="1.3" ry="0.8" fill="#fff" opacity="0.45" transform="rotate(30 22.5 9.6)" />
          </symbol>
        ))}
      </defs>
    </svg>
  );
}

interface Props {
  tone?: HeartTone;
  className?: string;
  size?: number | string;
  title?: string;
}

export function GlossyHeart({ tone = 'rose', className, size = 32, title }: Props) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <use href={`#heart-${tone}`} />
    </svg>
  );
}
