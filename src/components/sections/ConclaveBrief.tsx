import Image from 'next/image';
import { EVENT } from '@/content/event';
import { Reveal } from '@/components/ui/Reveal';
import { Stats } from './Stats';
import { PosterTilt } from './PosterTilt';

export function ConclaveBrief() {
  return (
    <section className="shell py-[var(--section-y)]">
      <Stats />
      <div className="mt-20 grid grid-cols-[minmax(0,1fr)] items-center gap-16 lg:grid-cols-12">
        <Reveal className="lg:col-span-5" scale={0.94}>
          <PosterTilt>
            <Image
              src="/mun/poster.webp"
              alt="Youth Policy Conclave official poster — 22 December 2026, 09:00 AM to 04:00 PM, Auditorium, 7th Block, Malla Reddy University"
              width={1145}
              height={1373}
              className="h-auto w-full"
              sizes="(min-width: 1024px) 30vw, 90vw"
            />
          </PosterTilt>
        </Reveal>
        <div className="space-y-8 lg:col-span-6 lg:col-start-7">
          <Reveal>
            <p className="text-lede text-ivory/85">
              Following the Club&apos;s foundational parliamentary and diplomatic initiatives, this edition opens the floor to every school and department of the university — Treasury benches,
              Opposition benches and Executive Ministries — for evidence-based policy formulation, legislative drafting and democratic governance.
            </p>
          </Reveal>
          <dl className="grid gap-x-8 gap-y-7 border-t border-[var(--rule-strong)] pt-8 sm:grid-cols-2">
            {[
              { k: 'Format', v: 'Lok Sabha chamber — Question Hour, Zero Hour, Calling Attention Motions & Division Voting' },
              { k: 'Delegation', v: 'Teams of 2–5 delegates, each representing a party bloc' },
            ].map((d, i) => (
              <Reveal key={d.k} delay={0.05 + i * 0.06}>
                <dt className="label text-muted">{d.k}</dt>
                <dd className="mt-2">{d.v}</dd>
              </Reveal>
            ))}
            {EVENT.people.map((p, i) => (
              <Reveal key={p.name} delay={0.17 + i * 0.06}>
                <dt className="label text-muted">{p.role}</dt>
                <dd className="mt-2 font-display text-xl">{p.name}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
