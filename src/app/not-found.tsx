import Link from 'next/link';
import { Hemicycle } from '@/components/site/Hemicycle';
import { FestoraMark } from '@/components/brand/Festora';
import { MaskedLines, Reveal } from '@/components/ui/Reveal';
import { NAV } from '@/content/nav';

export default function NotFound() {
  return (
    <section className="relative isolate flex min-h-[86svh] flex-col justify-center overflow-hidden pt-[var(--header-h)]">
      <Hemicycle accent="#ec8a3f" className="pointer-events-none absolute -bottom-6 left-1/2 -z-10 w-[min(900px,140vw)] -translate-x-1/2 opacity-30 sm:opacity-50" />
      <div className="shell">
        <Reveal>
          <p className="label flex items-center gap-2 text-saffron">
            <FestoraMark height={14} /> 404 · Out of order
          </p>
        </Reveal>
        <h1 className="mt-6 max-w-[14ch] font-display text-display">
          <MaskedLines lines={['That motion isn’t', <em key="p" className="text-brass-soft">on the paper.</em>]} />
        </h1>
        <Reveal delay={0.3}>
          <p className="mt-6 max-w-[48ch] text-lede text-ivory/80">The Chair rules the page you asked for out of order. Try one of these instead.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/" className="btn-brass">
              Back to the House
            </Link>
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="btn-ghost">
                {n.short}
              </Link>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
