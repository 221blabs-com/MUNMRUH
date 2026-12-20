import Link from 'next/link';
import { EVENT } from '@/content/event';
import { LazyChamber } from '@/components/three/LazyScenes';
import { MaskedLines, Reveal } from '@/components/ui/Reveal';
import { ArrowRight } from '@/components/ui/Icons';
import { Magnetic } from '@/components/ui/Reveal';
import { FestoraMark } from '@/components/brand/Festora';
import { DivisionButton } from './DivisionButton';
import { Countdown } from './Countdown';
import { DELEGATE_FEE, EARLY_BIRD, REGULAR_FEE } from '@/lib/pricing';
import { formatINR } from '@/lib/format';

export function Hero() {
  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden" aria-labelledby="hero-title">
      <LazyChamber className="absolute inset-0 -z-10" />
      {/* legibility veil */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(7,21,16,0.92)_0%,rgba(7,21,16,0.55)_45%,rgba(7,21,16,0)_75%),linear-gradient(0deg,rgba(7,21,16,1)_0%,rgba(7,21,16,0)_35%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(7,21,16,0.35)_0%,rgba(7,21,16,0.8)_40%,rgba(7,21,16,0.8)_70%,rgba(7,21,16,0.35)_100%)] md:hidden" />

      <div className="shell flex min-h-[100svh] flex-col justify-end pb-[clamp(2.5rem,7vh,5rem)] pt-[calc(var(--header-h)+3rem)]">
        <Reveal>
          <p className="label flex flex-wrap items-center gap-x-3 gap-y-2 text-brass">
            <span className="inline-flex items-center gap-2 text-brass-soft">
              <FestoraMark height={16} /> Festora presents
            </span>
            <span className="text-muted">·</span>
            <span className="text-ivory/70">{EVENT.hostShort}</span>
          </p>
        </Reveal>
        <h1 id="hero-title" className="mt-6 font-display text-display">
          <MaskedLines lines={['Youth', <span key="p" className="italic text-brass-soft">Policy</span>, 'Conclave']} />
        </h1>
        <Reveal delay={0.25}>
          <div className="mt-6 flex items-center gap-4">
            <span className="tricolour w-14" />
            <p className="label text-ivory">{EVENT.kind}</p>
          </div>
          <p className="mt-6 max-w-[46ch] text-lede text-ivory/85">
            250 young parliamentarians. One Lok Sabha. A day of Question Hour, Zero Hour and division votes on the bills that will shape the SDGs.
          </p>
        </Reveal>

        <Reveal delay={0.35}>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Magnetic>
              <Link href="/register" className="btn-brass group">
                Register your delegation <ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </Magnetic>
            <Link href="/house" className="btn-ghost group">
              Enter the House <ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <DivisionButton />
          </div>
          <p className="mt-5 text-[0.9375rem] text-ivory/80">
            {EARLY_BIRD ? (
              <>
                <span className="label mr-2 bg-saffron px-2 py-0.5 text-chamber">Early bird</span>
                <strong className="font-semibold text-ivory">{formatINR(DELEGATE_FEE)}</strong> <s className="text-muted">{formatINR(REGULAR_FEE)}</s> a delegate ·{' '}
              </>
            ) : null}
            Delegate kit · Hard-copy certificate · Refreshments
          </p>
        </Reveal>

        <Reveal delay={0.45}>
          <div className="mt-14 grid gap-8 border-t border-[var(--rule-strong)] pt-8 md:grid-cols-[auto_1fr] md:items-end md:gap-16">
            <Countdown />
            <dl className="grid grid-cols-2 gap-6 text-[0.9375rem] sm:grid-cols-3">
              <div>
                <dt className="label text-muted">Date</dt>
                <dd className="mt-1.5">
                  {EVENT.day}, {EVENT.date}
                </dd>
              </div>
              <div>
                <dt className="label text-muted">Time</dt>
                <dd className="mt-1.5">{EVENT.time}</dd>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <dt className="label text-muted">Venue</dt>
                <dd className="mt-1.5">
                  {EVENT.venue}, {EVENT.campus}
                </dd>
              </div>
            </dl>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
