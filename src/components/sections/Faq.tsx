import { FAQ } from '@/content/faq';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHead } from './SectionHead';

export function Faq() {
  return (
    <section id="faq" className="border-t border-[var(--rule)] bg-bench/50 py-[var(--section-y)]">
      <div className="shell">
        <SectionHead index="06" eyebrow="Questions" title={['Points of', 'information.']} />
        <div className="mt-14 grid grid-cols-[minmax(0,1fr)] lg:grid-cols-12">
          <div className="lg:col-span-9 lg:col-start-4">
            {FAQ.map((f, i) => (
              <Reveal key={f.q} delay={i * 0.03}>
                <details className="group border-b border-[var(--rule-strong)] py-6 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-display text-2xl">
                    {f.q}
                    <span aria-hidden className="mt-2 text-brass transition-transform duration-300 group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-4 max-w-[62ch] text-ivory/80">{f.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
