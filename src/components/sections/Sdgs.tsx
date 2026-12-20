import { SDGS, OUTCOMES } from '@/content/event';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHead } from './SectionHead';

export function Sdgs() {
  return (
    <section className="shell py-[var(--section-y)]">
      <SectionHead
        index="02"
        eyebrow="SDG Agenda"
        title={['Five goals on', 'the order paper.']}
        lede="The Draft SDG Policy Bill is built around five UN Sustainable Development Goals. Every question, motion and amendment ties back to one of them."
      />

      <div className="mt-10 grid gap-3 sm:mt-16 sm:gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {SDGS.map((g, i) => (
          <Reveal key={g.n} delay={i * 0.08} y={48} className="h-full">
            <article className="group relative flex h-full flex-col overflow-hidden panel p-6 transition-[transform,border-color] duration-500 hover:-translate-y-2 hover:border-[var(--rule-strong)] lg:min-h-[23rem]">
              <span aria-hidden className="absolute inset-x-0 top-0 h-1 origin-left transition-transform duration-700 group-hover:scale-y-[3]" style={{ background: g.color }} />
              <span aria-hidden className="pointer-events-none absolute -bottom-16 -right-16 h-40 w-40 rounded-full opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-40" style={{ background: g.color }} />
              <p className="font-display text-7xl leading-none transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1 group-hover:scale-105" style={{ color: g.color }}>
                {g.n}
              </p>
              <p className="label mt-4 text-muted">SDG {g.n}</p>
              <h3 className="mt-2 font-display text-2xl leading-tight">{g.name}</h3>
              <p className="mt-4 text-[0.9375rem] leading-relaxed text-ivory/75">{g.body}</p>
            </article>
          </Reveal>
        ))}
      </div>

      <div className="mt-16 grid sm:mt-24 grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-3">
          <p className="label text-brass">What delegates leave with</p>
        </Reveal>
        <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-9">
          {OUTCOMES.map((o, i) => (
            <Reveal key={o.title} delay={i * 0.07} className="group border-t border-[var(--rule-strong)] pt-6">
              <p className="font-mono text-sm text-brass transition-transform duration-500 group-hover:translate-x-1">0{i + 1}</p>
              <h3 className="mt-3 font-display text-2xl">{o.title}</h3>
              <p className="mt-3 text-ivory/75">{o.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
