import Image from 'next/image';

/** The MRU MUN Club seal, taken from the official poster. */
export function MunSeal({ size = 40, className = '' }: { size?: number; className?: string }) {
  return <Image src="/mun/mru-mun-logo.webp" alt="MRU MUN Club" width={size} height={size} className={`rounded-full ${className}`} style={{ width: size, height: size }} unoptimized />;
}

export function ConclaveLockup({ size = 38 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-3">
      <MunSeal size={size} />
      <span className="leading-none">
        <span className="block font-display text-[1.05rem] tracking-[0.01em]">Youth Policy Conclave</span>
        <span className="label mt-1 block text-[0.6rem] text-brass">MRU MUN Club · 2026</span>
      </span>
    </span>
  );
}
