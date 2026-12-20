import Link from 'next/link';
import { BENCHES, PARTIES } from '@/content/event';
import { LazyHouseMap } from '@/components/three/LazyScenes';
import { Reveal } from '@/components/ui/Reveal';
import { ArrowRight } from '@/components/ui/Icons';
import { SectionHead } from './SectionHead';

export function LiveHouse() {
  return (
    <section className="relative bg-[radial-gradient(80%_60%_at_50%_0%,rgba(47,138,95,0.14),transparent_70%)]">
      <div className="shell py-[var(--section-y)]">
        <Reveal blur>
          <LazyHouseMap />
        </Reveal>
      </div>
    </section>
  );
}

export function PartyRoster() {
  return (
    <section className="shell pb-[var(--section-y)]">
      <SectionHead
        index="02"
        eyebrow="Party blocs"
        title={['Pick the bloc', 'you will sit for.']}
        lede="One party for the whole delegation. Six are ECI-recognised national parties; the seventh is a movement bloc."
      />
      <ul className="mt-10 grid grid-cols-2 gap-2.5 sm:mt-14 sm:gap-3 lg:grid-cols-3">
        {PARTIES.map((p, i) => (
          <Reveal as="li" key={p.id} delay={(i % 3) * 0.07} y={36} className={p.kind === 'movement' ? 'col-span-2 sm:col-span-1' : ''}>
            <Link
              href={`/register?party=${p.id}`}
              className="group relative flex h-full flex-col overflow-hidden panel p-4 transition sm:p-6-[border-color,transform] duration-500 hover:-translate-y-1 hover:border-[var(--rule-strong)]"
              style={{ ['--party' as string]: p.color }}
            >
              <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-[linear-gradient(0deg,color-mix(in_srgb,var(--party)_22%,transparent),transparent)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100" />
              <span className="relative flex items-center justify-between gap-3 sm:gap-4">
                <span className="flex items-center gap-2.5 sm:gap-3">
                  <span className="h-3.5 w-3.5 rounded-full shadow-[0_0_0_4px_color-mix(in_srgb,var(--party)_25%,transparent)]" style={{ background: p.color }} />
                  <span className="font-display text-2xl sm:text-3xl">{p.abbr}</span>
                </span>
                <span className={`label ${p.kind === 'movement' ? 'text-saffron' : 'hidden text-muted sm:inline'}`}>{p.kind === 'movement' ? 'Movement' : 'National party'}</span>
              </span>
              <span className="relative mt-2 text-[0.875rem] leading-snug text-ivory/80 sm:mt-3 sm:text-base">{p.name}</span>
              {p.kind === 'movement' ? <span className="relative mt-2 text-[0.8125rem] text-muted">Youth-led satirical pressure movement — not ECI-recognised.</span> : null}
              <span className="label relative mt-auto flex items-center gap-2 pt-5 text-brass-soft sm:pt-8">
                <span className="sm:hidden">Register</span>
                <span className="hidden sm:inline">Register for {p.abbr}</span> <ArrowRight size={12} className="transition-transform duration-500 group-hover:translate-x-1.5" />
              </span>
            </Link>
          </Reveal>
        ))}
      </ul>
      <p className="label mt-6 text-muted">
        Party status per the Election Commission of India list ·{' '}
        <a href="/docs/ypc-party-reference-sheet.pdf" target="_blank" rel="noopener" className="link-line text-brass-soft">
          MUN reference sheet (PDF)
        </a>
      </p>
    </section>
  );
}

export function Benches() {
  return (
    <section className="shell pb-[var(--section-y)]">
      <SectionHead index="03" eyebrow="Benches" title={['Who sits', 'where.']} lede="Bench allocation is announced at the registration desk on the day." />
      <div className="mt-14 grid gap-px overflow-hidden bg-[var(--rule)] sm:grid-cols-2 lg:grid-cols-4">
        {BENCHES.map((b, i) => (
          <Reveal key={b.name} delay={i * 0.07} className="group bg-chamber p-7 transition-colors duration-500 hover:bg-bench">
            <p className="font-mono text-sm text-brass">{String(i + 1).padStart(2, '0')}</p>
            <h3 className="mt-4 font-display text-2xl transition-transform duration-500 group-hover:translate-x-1">{b.name}</h3>
            <p className="mt-3 text-[0.9375rem] text-ivory/75">{b.body}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
