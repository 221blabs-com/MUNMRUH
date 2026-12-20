import Link from 'next/link';
import { EVENT, TEAM } from '@/content/event';
import { DELEGATE_FEE, EARLY_BIRD, EARLY_BIRD_SAVING, PER_DELEGATE_TOTAL, PLATFORM_FEE, REGULAR_FEE } from '@/lib/pricing';
import { Inclusions } from '@/components/ui/Inclusions';
import { formatINR } from '@/lib/format';
import { Reveal } from '@/components/ui/Reveal';
import { ArrowRight } from '@/components/ui/Icons';
import { MunSeal } from '@/components/ui/Logos';

export function Pass() {
  return (
    <section id="register" className="shell py-[var(--section-y)]">
      <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-14 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Reveal>
            <p className="label text-brass">
              <span className="text-muted">05 /</span> Delegate pass
            </p>
            <h2 className="mt-6 font-display text-headline">
              Take your seat
              <br />
              in the House.
            </h2>
            <p className="mt-6 max-w-[48ch] text-lede text-ivory/80">
              Register a delegation of {TEAM.min}–{TEAM.max}. Choose your party, pay once for everyone, and each delegate gets a personal QR pass by email for the registration desk.
            </p>
            <p className="label mt-10 text-brass">Every delegate gets</p>
            <div className="mt-4">
              <Inclusions />
            </div>
            <p className="mt-5 text-[0.9375rem] text-ivory/75">
              Plus a full-day sitting across three sessions, and a shot at &lsquo;Best Parliamentarian&rsquo;.
            </p>
          </Reveal>
        </div>

        {/* the pass itself */}
        <Reveal delay={0.1} className="lg:col-span-5 lg:col-start-8">
          <div className="group relative [perspective:1200px]">
            <article className="panel panel-brass relative overflow-hidden transition-transform duration-700 [transform-style:preserve-3d] group-hover:[transform:rotateX(6deg)_rotateY(-8deg)]">
              <div className="tricolour" />
              <div className="flex items-start justify-between gap-6 p-8">
                <div>
                  <p className="label text-brass">Admit one delegate</p>
                  <p className="mt-3 font-display text-3xl leading-tight">{EVENT.fullName}</p>
                  <p className="mt-2 text-[0.9375rem] text-muted">
                    {EVENT.dateShort} · {EVENT.venue}
                  </p>
                </div>
                <MunSeal size={58} />
              </div>
              <span aria-hidden className="perf-x block text-brass/50" />
              <div className="flex flex-wrap items-end justify-between gap-6 p-8">
                <div>
                  {EARLY_BIRD ? (
                    <p className="label inline-block bg-saffron px-2.5 py-1 text-chamber">Early bird · save {formatINR(EARLY_BIRD_SAVING)}</p>
                  ) : (
                    <p className="label text-muted">Per delegate</p>
                  )}
                  <p className="mt-3 flex items-baseline gap-3">
                    <span className="font-display text-6xl leading-none tabular">{formatINR(DELEGATE_FEE)}</span>
                    {EARLY_BIRD ? (
                      <s className="font-display text-2xl text-muted tabular" aria-label={`Regular price ${formatINR(REGULAR_FEE)}`}>
                        {formatINR(REGULAR_FEE)}
                      </s>
                    ) : null}
                  </p>
                  <p className="mt-3 text-[0.8125rem] text-muted">
                    per delegate + {formatINR(PLATFORM_FEE)} platform fee · {formatINR(PER_DELEGATE_TOTAL)} total
                  </p>
                </div>
                <Link href="/register" className="btn-brass">
                  Register <ArrowRight size={12} />
                </Link>
              </div>
            </article>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
