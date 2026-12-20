import { AGENDA } from '@/content/event';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHead } from './SectionHead';

export function Agenda() {
  return (
    <section id="agenda" className="relative border-y border-[var(--rule)] bg-bench/50 py-[var(--section-y)]">
      <div className="shell">
        <SectionHead index="02" eyebrow="Order of Business" title={['From the first bell', 'to the final division.']} lede="The House sits from 09:00 AM to 04:00 PM. Three sessions, run to Lok Sabha procedure." />

        <ol className="mt-16 border-t border-[var(--rule-strong)]">
          {AGENDA.map((a, i) => (
            <Reveal as="li" key={a.time} delay={i * 0.04} className={`group grid gap-3 border-b border-[var(--rule)] py-7 md:grid-cols-12 md:gap-8 ${a.kind === 'break' ? 'opacity-60' : ''}`}>
              <p className="font-mono text-sm tabular text-brass md:col-span-2">{a.time}</p>
              <h3 className={`font-display md:col-span-5 ${a.kind === 'session' ? 'text-3xl md:text-4xl' : 'text-2xl'}`}>
                {a.kind === 'session' ? <span className="mr-3 inline-block h-2.5 w-2.5 -translate-y-1 rounded-full bg-saffron align-middle" aria-hidden /> : null}
                {a.title}
              </h3>
              <p className="text-ivory/75 md:col-span-5">{a.detail}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
