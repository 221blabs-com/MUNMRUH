import Link from 'next/link';
import { MaskedLines, Reveal } from '@/components/ui/Reveal';
import { Hemicycle } from './Hemicycle';
import { FestoraMark } from '@/components/brand/Festora';

/** Wide screens: the seat arc sits in the empty space beside the title instead of under the rule. */
export function HemicycleAside() {
  return <Hemicycle className="pointer-events-none absolute right-[clamp(1.25rem,4vw,3rem)] top-[calc(var(--header-h)+clamp(2.5rem,7vw,6rem)+4.5rem)] -z-10 hidden w-[clamp(22rem,calc(100%-58rem),38rem)] opacity-80 xl:block" />;
}

/** Header for every inner page: breadcrumb, numbered eyebrow, masked title, lede, hemicycle art. */
export function PageHero({ index, eyebrow, title, lede, children }: { index: string; eyebrow: string; title: React.ReactNode[]; lede?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-[var(--rule)]">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(70%_70%_at_85%_10%,rgba(47,138,95,0.2),transparent_65%)]" />
      <Hemicycle className="pointer-events-none absolute -right-24 bottom-0 -z-10 w-[min(760px,110vw)] opacity-25 sm:-right-10 sm:opacity-70 lg:right-0 xl:hidden" />
      <div className="shell relative pb-[clamp(2.75rem,8vw,7rem)] pt-[calc(var(--header-h)+clamp(1.75rem,7vw,6rem))]">
        <HemicycleAside />
        <Reveal>
          <nav aria-label="Breadcrumb" className="label flex flex-wrap items-center gap-2 text-muted">
            <FestoraMark height={14} />
            <Link href="/" className="transition-colors hover:text-brass-soft">
              Youth Policy Conclave
            </Link>
            <span aria-hidden>/</span>
            <span className="text-ivory/80" aria-current="page">
              {eyebrow}
            </span>
          </nav>
        </Reveal>
        <Reveal delay={0.05}>
          <p className="label mt-7 text-brass sm:mt-10">
            <span className="text-muted">{index} /</span> {eyebrow}
          </p>
        </Reveal>
        <h1 className="mt-5 max-w-[16ch] font-display text-display">
          <MaskedLines lines={title} delay={0.08} />
        </h1>
        {lede ? (
          <Reveal delay={0.3}>
            <p className="mt-6 max-w-[56ch] text-lede sm:mt-8 text-ivory/80">{lede}</p>
          </Reveal>
        ) : null}
        {children ? <Reveal delay={0.4}>{children}</Reveal> : null}
      </div>
    </section>
  );
}
