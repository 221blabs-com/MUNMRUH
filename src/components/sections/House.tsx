import { BENCHES } from '@/content/event';
import { LazyHouseMap } from '@/components/three/LazyScenes';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHead } from './SectionHead';

export function House() {
  return (
    <section id="house" className="relative border-y border-[var(--rule)] bg-[radial-gradient(80%_60%_at_50%_0%,rgba(47,138,95,0.14),transparent_70%)] py-[var(--section-y)]">
      <div className="shell">
        <SectionHead
          index="04"
          eyebrow="The House"
          title={['250 seats.', 'Seven blocs.', <span key="l" className="text-brass-soft">Fill them.</span>]}
          lede="Every delegation sits for one of the six ECI-recognised national parties — or for the Cockroach Janta Party, a youth-led satirical pressure movement that sits as a movement bloc, not a recognised national party."
        />
        <div className="mt-16">
          <LazyHouseMap />
        </div>

        <div className="mt-20 grid gap-px bg-[var(--rule)] sm:grid-cols-2 lg:grid-cols-4">
          {BENCHES.map((b, i) => (
            <Reveal key={b.name} delay={i * 0.05} className="bg-chamber p-7">
              <p className="font-mono text-sm text-brass">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-4 font-display text-2xl">{b.name}</h3>
              <p className="mt-3 text-[0.9375rem] text-ivory/75">{b.body}</p>
            </Reveal>
          ))}
        </div>
        <p className="label mt-6 text-muted">
          Party status per the Election Commission of India list ·{' '}
          <a href="/docs/ypc-party-reference-sheet.pdf" target="_blank" rel="noopener" className="link-line text-brass-soft">
            MUN reference sheet (PDF)
          </a>
        </p>
      </div>
    </section>
  );
}
