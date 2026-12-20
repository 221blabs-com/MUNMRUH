import Link from 'next/link';
import { EVENT } from '@/content/event';
import { NAV } from '@/content/nav';
import { MunSeal } from '@/components/ui/Logos';
import { FestoraMark } from '@/components/brand/Festora';
import { Reveal } from '@/components/ui/Reveal';

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-[var(--rule)] bg-bench/70">
      <div className="tricolour opacity-80" />
      <div className="shell grid grid-cols-2 gap-x-6 gap-y-10 py-12 sm:py-16 md:gap-12 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <Reveal className="col-span-2 max-w-sm md:col-span-1">
          <div className="flex items-center gap-4">
            <FestoraMark height={52} title="Festora" />
            <span aria-hidden className="h-10 w-px bg-[var(--rule-strong)]" />
            <MunSeal size={52} />
          </div>
          <p className="mt-6 font-display text-2xl leading-tight">{EVENT.fullName}</p>
          <p className="mt-3 text-[0.9375rem] text-muted">
            Presented on Festora with the {EVENT.host}, {EVENT.secretariat}.
          </p>
          <a href={`mailto:${EVENT.email}`} className="link-line mt-5 inline-block text-brass-soft">
            {EVENT.email}
          </a>
        </Reveal>
        <Reveal delay={0.05}>
          <p className="label text-brass">Explore</p>
          <ul className="mt-4 space-y-2.5 text-[0.9375rem]">
            <li>
              <Link href="/" className="link-line">
                The Chamber
              </Link>
            </li>
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="link-line">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="label text-brass">Delegates</p>
          <ul className="mt-4 space-y-2.5 text-[0.9375rem]">
            <li>
              <Link href="/register" className="link-line">
                Register a delegation
              </Link>
            </li>
            <li>
              <Link href="/ticket/find" className="link-line">
                Find my pass
              </Link>
            </li>
            <li>
              <a href="/docs/ypc-party-reference-sheet.pdf" className="link-line" target="_blank" rel="noopener">
                Party reference sheet (PDF)
              </a>
            </li>
          </ul>
        </Reveal>
        <Reveal delay={0.15} className="col-span-2 md:col-span-1">
          <p className="label text-brass">The sitting</p>
          <ul className="mt-4 space-y-2.5 text-[0.9375rem] text-ivory/85">
            <li>
              {EVENT.day}, {EVENT.date}
            </li>
            <li>{EVENT.time}</li>
            <li>
              {EVENT.venue}, {EVENT.campus}
            </li>
          </ul>
        </Reveal>
      </div>

      {/* signature: the Festora wordmark across the full width */}
      <div className="shell" aria-hidden>
        <Reveal y={60} blur>
          <span className="festora-wordmark block aspect-[1144/202] w-full bg-[linear-gradient(180deg,rgba(212,175,95,0.32),rgba(47,138,95,0.08))]" />
        </Reveal>
      </div>

      <div className="shell flex flex-wrap items-center justify-between gap-4 border-t border-[var(--rule)] py-6">
        <p className="label text-muted">© 2026 Festora · {EVENT.hostShort}</p>
        <a href="https://www.221blabs.com" className="label flex items-center gap-2 text-muted transition-colors hover:text-brass-soft" target="_blank" rel="noopener">
          <FestoraMark height={16} />
          Festora — event platform by 221B Labs
        </a>
      </div>
    </footer>
  );
}
