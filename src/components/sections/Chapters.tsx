import Link from 'next/link';
import { NAV } from '@/content/nav';
import { AGENDA, PARTIES, SDGS } from '@/content/event';
import { Reveal } from '@/components/ui/Reveal';
import { ArrowRight } from '@/components/ui/Icons';
import { SectionHead } from './SectionHead';
import { Stats } from './Stats';

const BLURB: Record<string, string> = {
  '/conclave': 'Why the House sits, who runs it, and the five SDGs on the order paper.',
  '/agenda': 'From the first bell at 09:00 AM to the final division at 03:15 PM.',
  '/house': 'The live 3D seat map — watch the blocs fill as delegations register.',
  '/faq': 'Fees, team size, what to bring, certificates and duty leave.',
};

function Visual({ href }: { href: string }) {
  if (href === '/conclave')
    return (
      <span className="flex gap-1.5">
        {SDGS.map((g) => (
          <span key={g.n} className="h-10 w-2.5 origin-bottom rounded-sm transition-transform duration-700 group-hover:scale-y-125" style={{ background: g.color }} />
        ))}
      </span>
    );
  if (href === '/agenda')
    return (
      <span className="font-mono text-xs leading-relaxed text-muted">
        {AGENDA.slice(0, 3).map((a) => (
          <span key={a.time} className="block transition-colors duration-500 group-hover:text-brass-soft">
            {a.time}
          </span>
        ))}
      </span>
    );
  if (href === '/house')
    return (
      <span className="flex -space-x-1.5">
        {PARTIES.map((p, i) => (
          <span key={p.id} className="h-5 w-5 rounded-full ring-2 ring-chamber transition-transform duration-500 group-hover:-translate-y-1" style={{ background: p.color, transitionDelay: `${i * 40}ms` }} />
        ))}
      </span>
    );
  return <span className="font-display text-5xl leading-none text-brass/70 transition-transform duration-700 group-hover:rotate-12">?</span>;
}

/** The site's pages, as an index on the home page. */
export function Chapters() {
  return (
    <section className="shell py-[var(--section-y)]">
      <SectionHead index="01" eyebrow="The order paper" title={['Everything about', 'the sitting.']} />
      <Stats className="mt-10 sm:mt-14" />
      <ul className="mt-px grid gap-px overflow-hidden bg-[var(--rule)] md:grid-cols-2">
        {NAV.map((n, i) => (
          <Reveal as="li" key={n.href} delay={(i % 2) * 0.08} className="bg-chamber">
            <Link href={n.href} className="group relative flex h-full min-h-[12.5rem] flex-col justify-between overflow-hidden p-6 sm:min-h-[16rem] sm:p-10">
              <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-[linear-gradient(0deg,rgba(47,138,95,0.16),transparent)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100" />
              <span className="relative flex items-start justify-between gap-6">
                <span className="font-mono text-sm text-brass">{String(i + 1).padStart(2, '0')}</span>
                <Visual href={n.href} />
              </span>
              <span className="relative mt-7 block sm:mt-10">
                <span className="flex items-end justify-between gap-6">
                  <span className="font-display text-[clamp(1.9rem,3.4vw,2.75rem)] leading-none transition-colors duration-500 group-hover:text-brass-soft">{n.label}</span>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[var(--rule-strong)] transition-all duration-500 group-hover:border-brass group-hover:bg-brass group-hover:text-chamber">
                    <ArrowRight size={15} />
                  </span>
                </span>
                <span className="mt-3 block max-w-[40ch] text-ivory/70">{BLURB[n.href]}</span>
              </span>
            </Link>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
