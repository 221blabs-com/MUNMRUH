import Link from 'next/link';
import { EVENT } from '@/content/event';
import { MaskedLines, Reveal } from '@/components/ui/Reveal';
import { ArrowRight, Gavel } from '@/components/ui/Icons';

export function Closing() {
  return (
    <section className="shell py-[var(--section-y)] text-center">
      <Reveal>
        <Gavel size={34} className="mx-auto text-brass" />
      </Reveal>
      <h2 className="mx-auto mt-8 max-w-[14ch] font-display text-display">
        <MaskedLines lines={['Order.', <span key="o" className="italic text-brass-soft">Order.</span>]} />
      </h2>
      <Reveal delay={0.15}>
        <p className="mx-auto mt-8 max-w-[44ch] text-lede text-ivory/80">
          The House sits on {EVENT.date}. {EVENT.tagline.join(' ')}
        </p>
        <Link href="/register" className="btn-brass mt-10">
          Register your delegation <ArrowRight size={13} />
        </Link>
      </Reveal>
    </section>
  );
}
