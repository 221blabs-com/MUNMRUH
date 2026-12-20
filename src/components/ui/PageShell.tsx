import { EVENT } from '@/content/event';
import { FestoraMark } from '@/components/brand/Festora';
import { Hemicycle } from '@/components/site/Hemicycle';
import { MaskedLines, Reveal } from '@/components/ui/Reveal';

/** Shell for transactional pages (success, failed, pass lookup): Festora breadcrumb, masked title, quiet hemicycle. */
export function PageShell({ eyebrow, title, children, tone = 'brass', aside }: { eyebrow: string; title: string; children: React.ReactNode; tone?: 'brass' | 'saffron'; aside?: React.ReactNode }) {
  return (
    <section className="relative isolate min-h-[80svh] overflow-hidden">
      <Hemicycle accent={tone === 'saffron' ? '#ec8a3f' : '#d4af5f'} className="pointer-events-none absolute -right-32 top-[calc(var(--header-h)+2rem)] -z-10 w-[min(680px,120vw)] opacity-20 sm:opacity-40" />
      <div className="shell pb-[var(--section-y)] pt-[calc(var(--header-h)+clamp(2rem,7vw,6rem))]">
        <Reveal>
          <p className={`label flex flex-wrap items-center gap-2 ${tone === 'saffron' ? 'text-saffron' : 'text-brass'}`}>
            <FestoraMark height={14} />
            {eyebrow} · <span className="text-muted">{EVENT.fullName}</span>
          </p>
        </Reveal>
        <h1 className="mt-6 max-w-[18ch] font-display text-headline">
          <MaskedLines lines={[title]} />
        </h1>
        {aside}
        <Reveal delay={0.25} className="mt-8">
          {children}
        </Reveal>
      </div>
    </section>
  );
}
