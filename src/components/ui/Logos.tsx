import Image from 'next/image';
import { FestoraMark } from '@/components/brand/Festora';

/** The MRU MUN Club seal, taken from the official poster. */
export function MunSeal({ size = 40, className = '' }: { size?: number; className?: string }) {
  return <Image src="/mun/mru-mun-logo.webp" alt="MRU MUN Club" width={size} height={size} className={`rounded-full ${className}`} style={{ width: size, height: size }} unoptimized />;
}

/** Festora mark × MUN seal, then the event name — the site's identity. */
export function ConclaveLockup({ size = 36 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-3">
      <span className="inline-flex items-center gap-2.5">
        <FestoraMark height={size} title="Festora" />
        <span aria-hidden className="h-6 w-px bg-[var(--rule-strong)]" />
        <MunSeal size={size} />
      </span>
      <span className="leading-none">
        <span className="block whitespace-nowrap font-display text-[1rem] tracking-[0.01em] sm:text-[1.05rem]">Youth Policy Conclave</span>
        <span className="label mt-1 block whitespace-nowrap text-[0.58rem] text-brass">Festora × MRU MUN Club</span>
      </span>
    </span>
  );
}
