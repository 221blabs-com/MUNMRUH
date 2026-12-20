import Link from 'next/link';
import { EVENT } from '@/content/event';
import { MunSeal } from '@/components/ui/Logos';
import { FestoraLockup } from '@/components/ui/FestoraLogo';

export function Footer() {
  return (
    <footer className="border-t border-[var(--rule)] bg-bench/60">
      <div className="tricolour opacity-70" />
      <div className="shell grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex items-start gap-5">
          <MunSeal size={64} />
          <div>
            <p className="font-display text-2xl">{EVENT.fullName}</p>
            <p className="mt-2 max-w-[34ch] text-[0.9375rem] text-muted">
              {EVENT.host} · {EVENT.secretariat}. {EVENT.address}.
            </p>
            <a href={`mailto:${EVENT.email}`} className="link-line mt-4 inline-block text-brass-soft">
              {EVENT.email}
            </a>
          </div>
        </div>
        <div>
          <p className="label text-brass">The sitting</p>
          <ul className="mt-4 space-y-2 text-[0.9375rem] text-ivory/85">
            <li>
              {EVENT.day}, {EVENT.date}
            </li>
            <li>{EVENT.time}</li>
            <li>
              {EVENT.venue}, {EVENT.campus}
            </li>
          </ul>
        </div>
        <div>
          <p className="label text-brass">Delegates</p>
          <ul className="mt-4 space-y-2 text-[0.9375rem]">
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
        </div>
      </div>
      <div className="shell flex flex-wrap items-center justify-between gap-4 border-t border-[var(--rule)] py-6">
        <p className="label text-muted">© 2026 {EVENT.hostShort}. Debate · Deliberate · Drive change.</p>
        <a href="https://www.221blabs.com" className="flex items-center gap-3 text-muted" target="_blank" rel="noopener">
          <span className="label">Ticketing by</span>
          <FestoraLockup markHeight={20} />
        </a>
      </div>
    </footer>
  );
}
