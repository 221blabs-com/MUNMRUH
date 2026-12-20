import Link from 'next/link';
import { ArrowRight } from '@/components/ui/Icons';
import { Reveal } from '@/components/ui/Reveal';

/** Big "next page" link at the foot of each inner page. */
export function NextPage({ href, eyebrow = 'Next', title, note }: { href: string; eyebrow?: string; title: string; note?: string }) {
  return (
    <section className="border-t border-[var(--rule)]">
      <Link href={href} className="group shell block py-[clamp(3.5rem,8vw,7rem)]">
        <Reveal>
          <p className="label text-brass">{eyebrow}</p>
          <div className="mt-5 flex items-end justify-between gap-6">
            <p className="font-display text-headline transition-colors duration-500 group-hover:text-brass-soft">{title}</p>
            <span className="mb-2 grid h-14 w-14 shrink-0 place-items-center rounded-full border border-[var(--rule-strong)] transition-all duration-500 group-hover:border-brass group-hover:bg-brass group-hover:text-chamber sm:h-20 sm:w-20">
              <ArrowRight size={20} className="transition-transform duration-500 group-hover:translate-x-1" />
            </span>
          </div>
          {note ? <p className="mt-4 max-w-[52ch] text-ivory/70">{note}</p> : null}
          <span aria-hidden className="mt-8 block h-px origin-left scale-x-[0.15] bg-brass transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" />
        </Reveal>
      </Link>
    </section>
  );
}
