import { EVENT } from '@/content/event';

export function PageShell({ eyebrow, title, children, tone = 'brass' }: { eyebrow: string; title: string; children: React.ReactNode; tone?: 'brass' | 'saffron' }) {
  return (
    <section className="shell min-h-[80svh] pb-[var(--section-y)] pt-[calc(var(--header-h)+clamp(3rem,7vw,6rem))]">
      <p className={`label ${tone === 'saffron' ? 'text-saffron' : 'text-brass'}`}>
        {eyebrow} · <span className="text-muted">{EVENT.fullName}</span>
      </p>
      <h1 className="mt-6 max-w-[18ch] font-display text-headline">{title}</h1>
      <div className="mt-8">{children}</div>
    </section>
  );
}
