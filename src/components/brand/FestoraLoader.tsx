import { FestoraMark } from './Festora';

/** Inline Festora loader — the mark breathing inside a brass orbit. */
export function FestoraLoader({ label = 'Loading', size = 56, className = '' }: { label?: string; size?: number; className?: string }) {
  const ring = size * 1.9;
  return (
    <div role="status" aria-live="polite" className={`flex flex-col items-center gap-5 ${className}`}>
      <span className="relative grid place-items-center" style={{ width: ring, height: ring }}>
        <svg viewBox="0 0 100 100" className="festora-loader__ring absolute inset-0" aria-hidden>
          <circle cx="50" cy="50" r="47" fill="none" stroke="rgba(242,234,216,0.1)" strokeWidth="1.2" />
          <circle cx="50" cy="50" r="47" fill="none" stroke="url(#fl-g)" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="70 226" />
          <defs>
            <linearGradient id="fl-g" x1="0" x2="1">
              <stop offset="0" stopColor="#2f8a5f" />
              <stop offset="1" stopColor="#d4af5f" />
            </linearGradient>
          </defs>
        </svg>
        <span className="route-curtain__pulse">
          <FestoraMark height={size} />
        </span>
      </span>
      <span className="label text-muted">{label}</span>
    </div>
  );
}
