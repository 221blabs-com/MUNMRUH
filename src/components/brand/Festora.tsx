import { FESTORA_PRIMARY, FESTORA_SECONDARY, FESTORA_VIEWBOX } from './festora-paths';

/** Colourways. "green" is the conclave edition; "original" is Festora's own red & cream. */
export const FESTORA_TONES = {
  green: { primary: '#3da672', secondary: '#e2c27c' },
  original: { primary: '#a01d33', secondary: '#e3cb9b' },
  mono: { primary: 'currentColor', secondary: 'currentColor' },
} as const;
export type FestoraTone = keyof typeof FESTORA_TONES;

const MARK_RATIO = 925 / 1024;
const WORDMARK_RATIO = 1144 / 202;

/** The Festora mark as vector paths — crisp at any size and animatable. */
export function FestoraMark({ height = 32, tone = 'green', className = '', title }: { height?: number; tone?: FestoraTone; className?: string; title?: string }) {
  const t = FESTORA_TONES[tone];
  return (
    <svg
      viewBox={FESTORA_VIEWBOX}
      width={Math.round(height * MARK_RATIO)}
      height={height}
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path d={FESTORA_PRIMARY} fill={t.primary} fillRule="evenodd" />
      <path d={FESTORA_SECONDARY} fill={t.secondary} fillRule="evenodd" />
    </svg>
  );
}

/** The official FESTORA wordmark, used as a mask so it takes any colour (currentColor). */
export function FestoraWordmark({ height = 14, className = '', label = true }: { height?: number; className?: string; label?: boolean }) {
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label ? 'Festora' : undefined}
      aria-hidden={label ? undefined : true}
      className={`festora-wordmark inline-block bg-current align-middle ${className}`}
      style={{ height, width: Math.round(height * WORDMARK_RATIO) }}
    />
  );
}

export function FestoraLockup({ height = 28, tone = 'green', className = '', wordClassName = 'text-brass-soft' }: { height?: number; tone?: FestoraTone; className?: string; wordClassName?: string }) {
  return (
    <span className={`inline-flex items-center gap-[0.45em] ${className}`} style={{ fontSize: height }}>
      <FestoraMark height={height} tone={tone} />
      <FestoraWordmark height={Math.round(height * 0.4)} className={wordClassName} />
    </span>
  );
}
