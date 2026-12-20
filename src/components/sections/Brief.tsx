import Image from 'next/image';
import { EVENT, STATS } from '@/content/event';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHead } from './SectionHead';

export function Brief() {
  return (
    <section id="brief" className="shell py-[var(--section-y)]">
      <SectionHead index="01" eyebrow="The Conclave" title={['A full sitting of the', <em key="e" className="text-brass-soft">Lok Sabha</em>, 'run by students.']} lede={EVENT.summary} />

      <div className="mt-16 grid grid-cols-2 gap-px bg-[var(--rule)] md:grid-cols-4">
        {STATS.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.06} className="bg-chamber p-6 md:p-8">
            <p className="font-display text-[clamp(2.75rem,5vw,4.25rem)] leading-none text-brass-soft tabular">{s.value}</p>
            <p className="label mt-3 text-muted">{s.label}</p>
          </Reveal>
        ))}
      </div>

      <div className="mt-20 grid grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <figure className="relative mx-auto max-w-md rotate-[-1.5deg] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]">
            <Image src="/mun/poster.webp" alt="Youth Policy Conclave official poster — 22 December 2026, 09:00 AM to 04:00 PM, Auditorium, 7th Block, Malla Reddy University" width={1145} height={1373} className="h-auto w-full" sizes="(min-width: 1024px) 30vw, 90vw" />
            <figcaption className="label absolute -bottom-8 left-0 text-muted">Official poster · Executive Secretariat</figcaption>
          </figure>
        </Reveal>
        <div className="space-y-8 lg:col-span-6 lg:col-start-7">
          <Reveal>
            <p className="text-lede text-ivory/85">
              Following the Club&apos;s foundational parliamentary and diplomatic initiatives, this edition opens the floor to every school and department of the university — Treasury benches,
              Opposition benches and Executive Ministries — for evidence-based policy formulation, legislative drafting and democratic governance.
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <dl className="grid gap-6 border-t border-[var(--rule-strong)] pt-8 sm:grid-cols-2">
              <div>
                <dt className="label text-muted">Format</dt>
                <dd className="mt-2">Lok Sabha chamber — Question Hour, Zero Hour, Calling Attention Motions &amp; Division Voting</dd>
              </div>
              <div>
                <dt className="label text-muted">Delegation</dt>
                <dd className="mt-2">Teams of 2–5 delegates, each representing a party bloc</dd>
              </div>
              {EVENT.people.map((p) => (
                <div key={p.name}>
                  <dt className="label text-muted">{p.role}</dt>
                  <dd className="mt-2 font-display text-xl">{p.name}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
